import { prisma } from "@/lib/db";
import { levelProgress } from "@/lib/services/xp";
import { endOfDay, startOfDay } from "@/lib/services/schedule";
import { computeActiveMs } from "@/lib/services/timer";
import { addDaysKey, toDayKey } from "@/lib/services/streaks";

function dayRange(days: number, end: Date = new Date()) {
  const endDay = startOfDay(end);
  const start = new Date(endDay);
  start.setDate(start.getDate() - (days - 1));
  return { start, end: endOfDay(end) };
}

function lastNDayKeys(days: number, end: Date = new Date()) {
  const endKey = toDayKey(end);
  return Array.from({ length: days }, (_, index) =>
    addDaysKey(endKey, -(days - 1 - index)),
  );
}

export async function getAnalyticsOverview(userId: string) {
  const now = new Date();
  const { start: start14, end } = dayRange(14, now);
  const { start: start30 } = dayRange(30, now);
  const dayKeys14 = lastNDayKeys(14, now);

  const [
    user,
    sessions14,
    sessions30,
    sessionsLifetime,
    activities14,
    lessonDone,
    reviews14,
    quizAttempts,
    achievements,
    recentXp,
  ] = await Promise.all([
    prisma.user.findUnique({
      where: { id: userId },
      select: {
        totalXp: true,
        level: true,
        currentStreak: true,
        longestStreak: true,
      },
    }),
    prisma.studySession.findMany({
      where: {
        userId,
        status: "COMPLETED",
        endedAt: { gte: start14, lte: end },
      },
      select: {
        endedAt: true,
        activeMs: true,
        subjectId: true,
        subject: { select: { name: true } },
      },
    }),
    prisma.studySession.findMany({
      where: {
        userId,
        status: "COMPLETED",
        endedAt: { gte: start30, lte: end },
      },
      select: { activeMs: true, endedAt: true },
    }),
    prisma.studySession.findMany({
      where: { userId, status: "COMPLETED" },
      select: { activeMs: true },
    }),
    prisma.scheduleActivity.findMany({
      where: {
        userId,
        startsAt: { gte: start14, lte: end },
      },
      select: {
        startsAt: true,
        plannedMinutes: true,
        actualMinutes: true,
        status: true,
      },
    }),
    prisma.lessonProgress.count({
      where: { userId, status: "COMPLETED" },
    }),
    prisma.reviewHistory.count({
      where: {
        flashcard: { userId },
        reviewedAt: { gte: start14, lte: end },
      },
    }),
    prisma.quizAttempt.findMany({
      where: { userId, completedAt: { not: null } },
      select: { score: true, completedAt: true },
      orderBy: { completedAt: "desc" },
      take: 20,
    }),
    prisma.userAchievement.findMany({
      where: { userId },
      include: { achievement: true },
      orderBy: { earnedAt: "desc" },
    }),
    prisma.xpLedger.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: 12,
    }),
  ]);

  const dailyMap = new Map<string, number>(dayKeys14.map((key) => [key, 0]));
  for (const session of sessions14) {
    if (!session.endedAt) continue;
    const key = toDayKey(session.endedAt);
    if (!dailyMap.has(key)) continue;
    dailyMap.set(
      key,
      (dailyMap.get(key) ?? 0) + Math.floor((session.activeMs ?? 0) / 60_000),
    );
  }

  const dailyStudy = dayKeys14.map((date) => ({
    date,
    minutes: dailyMap.get(date) ?? 0,
  }));

  const plannedVsActualMap = new Map<
    string,
    { planned: number; actual: number }
  >(dayKeys14.map((key) => [key, { planned: 0, actual: 0 }]));
  for (const activity of activities14) {
    const key = toDayKey(activity.startsAt);
    const row = plannedVsActualMap.get(key);
    if (!row) continue;
    row.planned += activity.plannedMinutes;
    row.actual += activity.actualMinutes ?? 0;
  }
  const plannedVsActual = dayKeys14.map((date) => ({
    date,
    ...(plannedVsActualMap.get(date) ?? { planned: 0, actual: 0 }),
  }));

  const subjectMinutes = new Map<string, number>();
  for (const session of sessions14) {
    const name = session.subject?.name ?? "Unassigned";
    subjectMinutes.set(
      name,
      (subjectMinutes.get(name) ?? 0) + Math.floor((session.activeMs ?? 0) / 60_000),
    );
  }
  const subjectDistribution = [...subjectMinutes.entries()]
    .map(([name, minutes]) => ({ name, minutes }))
    .sort((a, b) => b.minutes - a.minutes);

  const minutes14 = dailyStudy.reduce((sum, row) => sum + row.minutes, 0);
  const minutes30 = sessions30.reduce(
    (sum, session) => sum + Math.floor((session.activeMs ?? 0) / 60_000),
    0,
  );
  const minutesLifetime = sessionsLifetime.reduce(
    (sum, session) => sum + Math.floor((session.activeMs ?? 0) / 60_000),
    0,
  );

  const safeUser = user ?? {
    totalXp: 0,
    level: 1,
    currentStreak: 0,
    longestStreak: 0,
  };

  return {
    user: safeUser,
    level: levelProgress(safeUser.totalXp),
    totals: {
      minutes14,
      minutes30,
      minutesLifetime,
      lessonsCompleted: lessonDone,
      reviews14,
      quizAttempts: quizAttempts.length,
    },
    dailyStudy,
    plannedVsActual,
    subjectDistribution,
    quizAttempts,
    achievements,
    recentXp,
  };
}

export async function getGamificationSummary(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      totalXp: true,
      level: true,
      currentStreak: true,
      longestStreak: true,
    },
  });

  const safeUser = user ?? {
    totalXp: 0,
    level: 1,
    currentStreak: 0,
    longestStreak: 0,
  };

  const [achievements, recentXp] = await Promise.all([
    prisma.userAchievement.findMany({
      where: { userId },
      include: { achievement: true },
      orderBy: { earnedAt: "desc" },
      take: 5,
    }),
    prisma.xpLedger.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
  ]);

  return {
    user: safeUser,
    level: levelProgress(safeUser.totalXp),
    achievements,
    recentXp,
  };
}

/** Live running session minutes are excluded from lifetime charts (completed only). */
export async function getCompletedMinutesBetween(
  userId: string,
  start: Date,
  end: Date,
) {
  const sessions = await prisma.studySession.findMany({
    where: {
      userId,
      status: "COMPLETED",
      endedAt: { gte: start, lte: end },
    },
  });
  let totalMs = 0;
  for (const session of sessions) {
    totalMs += session.activeMs ?? computeActiveMs(session);
  }
  return Math.floor(totalMs / 60_000);
}
