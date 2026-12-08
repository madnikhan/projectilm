import { z } from "zod";

export const startTimerSchema = z.object({
  timerMode: z.enum(["STOPWATCH", "POMODORO", "DEEP_WORK", "CUSTOM"]),
  customFocusMinutes: z.coerce.number().int().min(1).max(240).optional(),
  customBreakMinutes: z.coerce.number().int().min(1).max(60).optional(),
  subjectId: z.string().cuid().optional().nullable(),
  courseId: z.string().cuid().optional().nullable(),
  moduleId: z.string().cuid().optional().nullable(),
  lessonId: z.string().cuid().optional().nullable(),
  researchProjectId: z.string().cuid().optional().nullable(),
  scheduleActivityId: z.string().cuid().optional().nullable(),
  notes: z.string().trim().max(4000).optional().or(z.literal("")),
  clientSessionKey: z.string().min(8).max(80).optional(),
});
