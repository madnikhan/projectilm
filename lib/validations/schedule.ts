import { z } from "zod";

export const scheduleActivityInputSchema = z.object({
  title: z.string().trim().min(1).max(160),
  description: z.string().trim().max(4000).optional().or(z.literal("")),
  subjectId: z.string().cuid().optional().nullable(),
  courseId: z.string().cuid().optional().nullable(),
  lessonId: z.string().cuid().optional().nullable(),
  startsAt: z.string().datetime({ offset: true }).or(z.string().min(1)),
  endsAt: z.string().datetime({ offset: true }).or(z.string().min(1)),
  plannedMinutes: z.coerce.number().int().min(1).max(24 * 60),
  status: z
    .enum(["PENDING", "COMPLETED", "MISSED", "RESCHEDULED", "CANCELLED"])
    .default("PENDING"),
  isRecurring: z.boolean().default(false),
  recurrenceFrequency: z.enum(["DAILY", "WEEKLY"]).optional().nullable(),
  recurrenceDaysOfWeek: z.array(z.number().int().min(0).max(6)).optional(),
  recurrenceUntil: z.string().optional().nullable(),
  timezone: z.string().default("Europe/London"),
  reminderMinutesBefore: z.coerce.number().int().min(0).max(24 * 60).optional().nullable(),
});

export const rescheduleSchema = z.object({
  id: z.string().cuid(),
  startsAt: z.string().min(1),
  endsAt: z.string().min(1),
});

export const studyGoalsSchema = z.object({
  dailyTargetMinutes: z.coerce.number().int().min(15).max(24 * 60),
  weeklyTargetMinutes: z.coerce.number().int().min(60).max(7 * 24 * 60),
  timezone: z.string().min(1).max(64),
  programmeStartDate: z.string().min(1),
  restDayOfWeek: z.coerce.number().int().min(0).max(6),
});
