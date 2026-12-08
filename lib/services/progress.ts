import type { LessonProgressStatus } from "@prisma/client";

export type ProgressCounts = {
  total: number;
  completed: number;
  inProgress: number;
  notStarted: number;
  percent: number;
};

export function summarizeProgress(
  statuses: Array<LessonProgressStatus | null | undefined>,
): ProgressCounts {
  const total = statuses.length;
  let completed = 0;
  let inProgress = 0;
  let notStarted = 0;

  for (const status of statuses) {
    if (status === "COMPLETED") completed += 1;
    else if (status === "IN_PROGRESS") inProgress += 1;
    else notStarted += 1;
  }

  const percent = total === 0 ? 0 : Math.round((completed / total) * 100);

  return { total, completed, inProgress, notStarted, percent };
}

export function rollupCoursePercent(
  modulePercents: number[],
): number {
  if (modulePercents.length === 0) return 0;
  const sum = modulePercents.reduce((acc, value) => acc + value, 0);
  return Math.round(sum / modulePercents.length);
}
