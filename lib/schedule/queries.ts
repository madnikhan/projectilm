import { prisma } from "@/lib/db";
import {
  endOfDay,
  expandRecurrence,
  markMissedIfPast,
  startOfDay,
} from "@/lib/services/schedule";

export type CalendarEventDTO = {
  id: string;
  sourceId: string;
  title: string;
  start: string;
  end: string;
  status: string;
  plannedMinutes: number;
  actualMinutes: number | null;
  isRecurring: boolean;
  subjectName?: string | null;
  lessonId?: string | null;
  description?: string | null;
};

export async function listActivitiesInRange(
  userId: string,
  rangeStart: Date,
  rangeEnd: Date,
) {
  const activities = await prisma.scheduleActivity.findMany({
    where: {
      userId,
      OR: [
        {
          isRecurring: false,
          startsAt: { lte: rangeEnd },
          endsAt: { gte: rangeStart },
        },
        {
          isRecurring: true,
          startsAt: { lte: rangeEnd },
          OR: [{ recurrenceEndsAt: null }, { recurrenceEndsAt: { gte: rangeStart } }],
        },
      ],
    },
    include: {
      subject: { select: { name: true } },
    },
    orderBy: { startsAt: "asc" },
  });

  const now = new Date();
  const events: CalendarEventDTO[] = [];

  for (const activity of activities) {
    const occurrences = expandRecurrence({
      startsAt: activity.startsAt,
      endsAt: activity.endsAt,
      recurrenceRule: activity.recurrenceRule,
      rangeStart,
      rangeEnd,
    });

    for (const [index, occurrence] of occurrences.entries()) {
      const status = markMissedIfPast(activity.status, occurrence.endsAt, now);
      events.push({
        id: activity.isRecurring ? `${activity.id}:${index}` : activity.id,
        sourceId: activity.id,
        title: activity.title,
        start: occurrence.startsAt.toISOString(),
        end: occurrence.endsAt.toISOString(),
        status,
        plannedMinutes: activity.plannedMinutes,
        actualMinutes: activity.actualMinutes,
        isRecurring: activity.isRecurring,
        subjectName: activity.subject?.name ?? null,
        lessonId: activity.lessonId,
        description: activity.description,
      });
    }
  }

  return events.sort(
    (a, b) => new Date(a.start).getTime() - new Date(b.start).getTime(),
  );
}

export async function getTodaySchedule(userId: string, day: Date = new Date()) {
  return listActivitiesInRange(userId, startOfDay(day), endOfDay(day));
}

export async function getActivity(userId: string, id: string) {
  return prisma.scheduleActivity.findFirst({
    where: { id, userId },
    include: {
      subject: true,
      course: true,
      lesson: true,
    },
  });
}

export async function listSubjectOptions(userId: string) {
  return prisma.subject.findMany({
    where: { userId },
    orderBy: { sortOrder: "asc" },
    select: { id: true, name: true },
  });
}

export async function getStudyPreferences(userId: string) {
  const [goals, preferences] = await Promise.all([
    prisma.studyGoals.findUnique({ where: { userId } }),
    prisma.userPreferences.findUnique({ where: { userId } }),
  ]);

  return {
    dailyTargetMinutes: goals?.dailyTargetMinutes ?? 180,
    weeklyTargetMinutes: goals?.weeklyTargetMinutes ?? 1080,
    timezone: preferences?.timezone ?? "Europe/London",
    programmeStartDate:
      preferences?.programmeStartDate?.toISOString().slice(0, 10) ?? "2027-01-01",
    restDayOfWeek: preferences?.restDayOfWeek ?? 5,
  };
}
