import { prisma } from "@/lib/db";
import { endOfDay, startOfDay } from "@/lib/services/schedule";
import { computeActiveMs } from "@/lib/services/timer";

export async function getActiveStudySession(userId: string) {
  return prisma.studySession.findFirst({
    where: {
      userId,
      status: { in: ["RUNNING", "PAUSED"] },
    },
    include: {
      subject: { select: { id: true, name: true } },
      lesson: { select: { id: true, name: true } },
      scheduleActivity: { select: { id: true, title: true } },
    },
  });
}

export async function getTodayStudiedMinutes(userId: string, day: Date = new Date()) {
  const sessions = await prisma.studySession.findMany({
    where: {
      userId,
      OR: [
        {
          status: "COMPLETED",
          endedAt: { gte: startOfDay(day), lte: endOfDay(day) },
        },
        {
          status: { in: ["RUNNING", "PAUSED"] },
          startedAt: { lte: endOfDay(day) },
        },
      ],
    },
  });

  const now = new Date();
  let totalMs = 0;
  for (const session of sessions) {
    totalMs += computeActiveMs(session, now);
  }
  return Math.floor(totalMs / 60_000);
}

export async function getWeekStudiedMinutes(userId: string, day: Date = new Date()) {
  const start = startOfDay(day);
  const dayOfWeek = start.getDay(); // 0 Sun
  const mondayOffset = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
  start.setDate(start.getDate() + mondayOffset);
  const end = endOfDay(new Date(start));
  end.setDate(start.getDate() + 6);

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

export async function listTimerContextOptions(userId: string) {
  const [subjects, lessons, activities] = await Promise.all([
    prisma.subject.findMany({
      where: { userId },
      orderBy: { sortOrder: "asc" },
      select: { id: true, name: true },
    }),
    prisma.lesson.findMany({
      where: { userId },
      orderBy: { updatedAt: "desc" },
      take: 50,
      select: {
        id: true,
        name: true,
        moduleId: true,
        module: {
          select: {
            courseId: true,
            course: { select: { subjectId: true, name: true } },
            name: true,
          },
        },
      },
    }),
    prisma.scheduleActivity.findMany({
      where: {
        userId,
        status: { in: ["PENDING", "RESCHEDULED", "MISSED"] },
        startsAt: { gte: startOfDay(new Date()) },
      },
      orderBy: { startsAt: "asc" },
      take: 20,
      select: { id: true, title: true, startsAt: true },
    }),
  ]);

  return { subjects, lessons, activities };
}
