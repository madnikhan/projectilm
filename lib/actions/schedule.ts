"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { encodeRecurrence, nextStatusAfterDrag } from "@/lib/services/schedule";
import {
  rescheduleSchema,
  scheduleActivityInputSchema,
  studyGoalsSchema,
} from "@/lib/validations/schedule";

export type ActionResult<T = undefined> =
  | { ok: true; data: T }
  | { ok: false; error: string };

function emptyToNull(value?: string | null) {
  if (!value) return null;
  return value;
}

function revalidateSchedule() {
  revalidatePath("/schedule");
  revalidatePath("/");
  revalidatePath("/settings");
  revalidatePath("/timer");
}

export async function createScheduleActivity(
  input: unknown,
): Promise<ActionResult<{ id: string }>> {
  const user = await requireUser();
  const parsed = scheduleActivityInputSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Invalid activity data." };

  const startsAt = new Date(parsed.data.startsAt);
  const endsAt = new Date(parsed.data.endsAt);
  if (!(endsAt > startsAt)) {
    return { ok: false, error: "End time must be after start time." };
  }

  const recurrenceRule =
    parsed.data.isRecurring && parsed.data.recurrenceFrequency
      ? encodeRecurrence({
          frequency: parsed.data.recurrenceFrequency,
          daysOfWeek: parsed.data.recurrenceDaysOfWeek,
          until: parsed.data.recurrenceUntil || undefined,
        })
      : null;

  const activity = await prisma.scheduleActivity.create({
    data: {
      userId: user.id,
      title: parsed.data.title,
      description: emptyToNull(parsed.data.description),
      subjectId: emptyToNull(parsed.data.subjectId),
      courseId: emptyToNull(parsed.data.courseId),
      lessonId: emptyToNull(parsed.data.lessonId),
      startsAt,
      endsAt,
      plannedMinutes: parsed.data.plannedMinutes,
      status: parsed.data.status,
      isRecurring: parsed.data.isRecurring,
      recurrenceRule,
      recurrenceEndsAt: parsed.data.recurrenceUntil
        ? new Date(parsed.data.recurrenceUntil)
        : null,
      timezone: parsed.data.timezone,
      reminderMinutesBefore: parsed.data.reminderMinutesBefore ?? null,
    },
  });

  revalidateSchedule();
  return { ok: true, data: { id: activity.id } };
}

export async function updateScheduleActivity(
  id: string,
  input: unknown,
): Promise<ActionResult> {
  const user = await requireUser();
  const parsed = scheduleActivityInputSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Invalid activity data." };

  const existing = await prisma.scheduleActivity.findFirst({
    where: { id, userId: user.id },
  });
  if (!existing) return { ok: false, error: "Activity not found." };

  const startsAt = new Date(parsed.data.startsAt);
  const endsAt = new Date(parsed.data.endsAt);
  if (!(endsAt > startsAt)) {
    return { ok: false, error: "End time must be after start time." };
  }

  const recurrenceRule =
    parsed.data.isRecurring && parsed.data.recurrenceFrequency
      ? encodeRecurrence({
          frequency: parsed.data.recurrenceFrequency,
          daysOfWeek: parsed.data.recurrenceDaysOfWeek,
          until: parsed.data.recurrenceUntil || undefined,
        })
      : null;

  await prisma.scheduleActivity.update({
    where: { id },
    data: {
      title: parsed.data.title,
      description: emptyToNull(parsed.data.description),
      subjectId: emptyToNull(parsed.data.subjectId),
      courseId: emptyToNull(parsed.data.courseId),
      lessonId: emptyToNull(parsed.data.lessonId),
      startsAt,
      endsAt,
      plannedMinutes: parsed.data.plannedMinutes,
      status: parsed.data.status,
      isRecurring: parsed.data.isRecurring,
      recurrenceRule,
      recurrenceEndsAt: parsed.data.recurrenceUntil
        ? new Date(parsed.data.recurrenceUntil)
        : null,
      timezone: parsed.data.timezone,
      reminderMinutesBefore: parsed.data.reminderMinutesBefore ?? null,
    },
  });

  revalidateSchedule();
  return { ok: true, data: undefined };
}

export async function deleteScheduleActivity(id: string): Promise<ActionResult> {
  const user = await requireUser();
  const existing = await prisma.scheduleActivity.findFirst({
    where: { id, userId: user.id },
  });
  if (!existing) return { ok: false, error: "Activity not found." };

  await prisma.scheduleActivity.delete({ where: { id } });
  revalidateSchedule();
  return { ok: true, data: undefined };
}

export async function rescheduleActivity(input: unknown): Promise<ActionResult> {
  const user = await requireUser();
  const parsed = rescheduleSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Invalid reschedule payload." };

  const existing = await prisma.scheduleActivity.findFirst({
    where: { id: parsed.data.id, userId: user.id },
  });
  if (!existing) return { ok: false, error: "Activity not found." };

  const startsAt = new Date(parsed.data.startsAt);
  const endsAt = new Date(parsed.data.endsAt);
  if (!(endsAt > startsAt)) {
    return { ok: false, error: "End time must be after start time." };
  }

  const moved =
    startsAt.getTime() !== existing.startsAt.getTime() ||
    endsAt.getTime() !== existing.endsAt.getTime();

  const plannedMinutes = Math.max(
    1,
    Math.round((endsAt.getTime() - startsAt.getTime()) / 60_000),
  );

  await prisma.scheduleActivity.update({
    where: { id: existing.id },
    data: {
      startsAt,
      endsAt,
      plannedMinutes,
      status: nextStatusAfterDrag(existing.status, moved),
    },
  });

  revalidateSchedule();
  return { ok: true, data: undefined };
}

export async function setActivityStatus(
  id: string,
  status: "PENDING" | "COMPLETED" | "MISSED" | "RESCHEDULED" | "CANCELLED",
): Promise<ActionResult> {
  const user = await requireUser();
  const existing = await prisma.scheduleActivity.findFirst({
    where: { id, userId: user.id },
  });
  if (!existing) return { ok: false, error: "Activity not found." };

  await prisma.scheduleActivity.update({
    where: { id },
    data: { status },
  });

  if (status === "COMPLETED" && existing.status !== "COMPLETED") {
    const { grantXp } = await import("@/lib/gamification/grant");
    await grantXp({
      userId: user.id,
      reason: "ACTIVITY_COMPLETED",
      refType: "schedule_activity",
      refId: id,
    });
  }

  revalidateSchedule();
  revalidatePath("/analytics");
  return { ok: true, data: undefined };
}

export async function updateStudyPreferences(
  input: unknown,
): Promise<ActionResult> {
  const user = await requireUser();
  const parsed = studyGoalsSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Invalid preferences." };

  await prisma.$transaction([
    prisma.studyGoals.upsert({
      where: { userId: user.id },
      create: {
        userId: user.id,
        dailyTargetMinutes: parsed.data.dailyTargetMinutes,
        weeklyTargetMinutes: parsed.data.weeklyTargetMinutes,
      },
      update: {
        dailyTargetMinutes: parsed.data.dailyTargetMinutes,
        weeklyTargetMinutes: parsed.data.weeklyTargetMinutes,
      },
    }),
    prisma.userPreferences.upsert({
      where: { userId: user.id },
      create: {
        userId: user.id,
        timezone: parsed.data.timezone,
        programmeStartDate: new Date(parsed.data.programmeStartDate),
        restDayOfWeek: parsed.data.restDayOfWeek,
      },
      update: {
        timezone: parsed.data.timezone,
        programmeStartDate: new Date(parsed.data.programmeStartDate),
        restDayOfWeek: parsed.data.restDayOfWeek,
      },
    }),
  ]);

  revalidateSchedule();
  return { ok: true, data: undefined };
}
