import type { Prisma, XpReason } from "@prisma/client";
import { prisma } from "@/lib/db";
import { computeStreak, toDayKey } from "@/lib/services/streaks";
import {
  AWARD_XP_ON_SESSION_COMPLETE,
  canGrantXp,
  levelFromTotalXp,
  QUIZ_PASS_SCORE,
} from "@/lib/services/xp";

export { AWARD_XP_ON_SESSION_COMPLETE, QUIZ_PASS_SCORE };

type GrantArgs = {
  userId: string;
  reason: XpReason;
  refType: string;
  refId: string;
  amount?: number;
  trigger?: string;
  skipAchievementCheck?: boolean;
};

/** Idempotent XP grant keyed by reason + refType + refId. */
export async function grantXp(args: GrantArgs): Promise<{
  granted: boolean;
  amount: number;
  totalXp: number;
  level: number;
}> {
  const check = canGrantXp({
    reason: args.reason,
    amount: args.amount,
    trigger: args.trigger,
  });
  if (!check.ok) {
    const user = await prisma.user.findUniqueOrThrow({
      where: { id: args.userId },
      select: { totalXp: true, level: true },
    });
    return {
      granted: false,
      amount: 0,
      totalXp: user.totalXp,
      level: user.level,
    };
  }

  const existing = await prisma.xpLedger.findFirst({
    where: {
      userId: args.userId,
      reason: args.reason,
      refType: args.refType,
      refId: args.refId,
    },
  });
  if (existing) {
    const user = await prisma.user.findUniqueOrThrow({
      where: { id: args.userId },
      select: { totalXp: true, level: true },
    });
    return {
      granted: false,
      amount: 0,
      totalXp: user.totalXp,
      level: user.level,
    };
  }

  const result = await prisma.$transaction(async (tx) => {
    await tx.xpLedger.create({
      data: {
        userId: args.userId,
        amount: check.amount,
        reason: args.reason,
        refType: args.refType,
        refId: args.refId,
      },
    });

    const user = await tx.user.update({
      where: { id: args.userId },
      data: { totalXp: { increment: check.amount } },
      select: { totalXp: true },
    });

    const level = levelFromTotalXp(user.totalXp);
    await tx.user.update({
      where: { id: args.userId },
      data: { level },
    });

    return { totalXp: user.totalXp, level, amount: check.amount };
  });

  if (!args.skipAchievementCheck) {
    await evaluateAchievements(args.userId);
  }

  return {
    granted: true,
    amount: result.amount,
    totalXp: result.totalXp,
    level: result.level,
  };
}

export async function collectQualifyingDayKeys(userId: string): Promise<string[]> {
  const [sessions, lessons, reviews] = await Promise.all([
    prisma.studySession.findMany({
      where: { userId, status: "COMPLETED", endedAt: { not: null } },
      select: { endedAt: true, activeMs: true },
    }),
    prisma.lessonProgress.findMany({
      where: { userId, status: "COMPLETED", completedAt: { not: null } },
      select: { completedAt: true },
    }),
    prisma.reviewHistory.findMany({
      where: { flashcard: { userId } },
      select: { reviewedAt: true },
    }),
  ]);

  const keys = new Set<string>();
  for (const session of sessions) {
    if ((session.activeMs ?? 0) >= 5 * 60_000 && session.endedAt) {
      keys.add(toDayKey(session.endedAt));
    }
  }
  for (const lesson of lessons) {
    if (lesson.completedAt) keys.add(toDayKey(lesson.completedAt));
  }
  for (const review of reviews) {
    keys.add(toDayKey(review.reviewedAt));
  }
  return [...keys];
}

export async function refreshUserStreak(userId: string) {
  const keys = await collectQualifyingDayKeys(userId);
  const { current, longest } = computeStreak(keys);

  const user = await prisma.user.findUniqueOrThrow({
    where: { id: userId },
    select: { longestStreak: true },
  });

  await prisma.user.update({
    where: { id: userId },
    data: {
      currentStreak: current,
      longestStreak: Math.max(user.longestStreak, longest),
    },
  });

  if (current > 0 && current % 7 === 0) {
    await grantXp({
      userId,
      reason: "STREAK_BONUS",
      refType: "streak",
      refId: `streak-${current}`,
    });
  }

  return { current, longest: Math.max(user.longestStreak, longest) };
}

export async function evaluateAchievements(userId: string) {
  const [achievements, unlocked, user, lessonCount, reviewCount, quizPass, researching] =
    await Promise.all([
      prisma.achievement.findMany(),
      prisma.userAchievement.findMany({
        where: { userId },
        select: { achievementId: true },
      }),
      prisma.user.findUniqueOrThrow({
        where: { id: userId },
        select: { currentStreak: true },
      }),
      prisma.lessonProgress.count({
        where: { userId, status: "COMPLETED" },
      }),
      prisma.reviewHistory.count({
        where: { flashcard: { userId } },
      }),
      prisma.quizAttempt.count({
        where: { userId, score: { gte: QUIZ_PASS_SCORE }, completedAt: { not: null } },
      }),
      prisma.researchProject.count({
        where: {
          userId,
          status: { in: ["RESEARCHING", "ANALYSIS", "DRAFTING", "COMPLETED"] },
        },
      }),
    ]);

  const unlockedIds = new Set(unlocked.map((row) => row.achievementId));

  for (const achievement of achievements) {
    if (unlockedIds.has(achievement.id)) continue;

    let earned = false;
    switch (achievement.code) {
      case "FIRST_LESSON":
        earned = lessonCount >= 1;
        break;
      case "FIRST_REVIEW":
        earned = reviewCount >= 1;
        break;
      case "FIRST_QUIZ_PASS":
        earned = quizPass >= 1;
        break;
      case "WEEK_STREAK":
        earned = user.currentStreak >= 7;
        break;
      case "RESEARCH_START":
        earned = researching >= 1;
        break;
      default:
        earned = false;
    }

    if (!earned) continue;

    try {
      await prisma.userAchievement.create({
        data: {
          userId,
          achievementId: achievement.id,
          meta: { code: achievement.code } as Prisma.InputJsonValue,
        },
      });
    } catch {
      // Unique race — already unlocked
      continue;
    }

    if (achievement.xpReward > 0) {
      await grantXp({
        userId,
        reason: "MANUAL_ADJUSTMENT",
        amount: achievement.xpReward,
        refType: "achievement",
        refId: achievement.id,
        skipAchievementCheck: true,
      });
    }
  }
}

export async function upsertDailyProgress(
  userId: string,
  day: Date,
  studyMinutesDelta: number,
  lessonsDoneDelta = 0,
) {
  const date = new Date(Date.UTC(day.getUTCFullYear(), day.getUTCMonth(), day.getUTCDate()));
  await prisma.progressRecord.upsert({
    where: { userId_date: { userId, date } },
    create: {
      userId,
      date,
      studyMinutes: Math.max(0, studyMinutesDelta),
      lessonsDone: Math.max(0, lessonsDoneDelta),
    },
    update: {
      studyMinutes: { increment: studyMinutesDelta },
      lessonsDone: { increment: lessonsDoneDelta },
    },
  });
}
