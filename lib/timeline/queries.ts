import type { DatePrecision, TimelineCategory } from "@prisma/client";
import { prisma } from "@/lib/db";

export type TimelineFilters = {
  category?: TimelineCategory | "ALL";
  precision?: DatePrecision | "ALL";
  civilisation?: string;
  period?: string;
  q?: string;
};

export async function listTimelineEvents(userId: string, filters: TimelineFilters = {}) {
  const category =
    filters.category && filters.category !== "ALL" ? filters.category : undefined;
  const precision =
    filters.precision && filters.precision !== "ALL" ? filters.precision : undefined;
  const civilisation = filters.civilisation?.trim();
  const period = filters.period?.trim();
  const q = filters.q?.trim();

  return prisma.timelineEvent.findMany({
    where: {
      userId,
      ...(category ? { category } : {}),
      ...(precision ? { datePrecision: precision } : {}),
      ...(civilisation
        ? { relatedCivilisations: { has: civilisation } }
        : {}),
      ...(period
        ? { periodLabel: { contains: period, mode: "insensitive" } }
        : {}),
      ...(q
        ? {
            OR: [
              { title: { contains: q, mode: "insensitive" } },
              { description: { contains: q, mode: "insensitive" } },
              { location: { contains: q, mode: "insensitive" } },
              { periodLabel: { contains: q, mode: "insensitive" } },
            ],
          }
        : {}),
    },
    orderBy: [{ startDate: "asc" }, { title: "asc" }],
  });
}

export async function getTimelineEvent(userId: string, id: string) {
  return prisma.timelineEvent.findFirst({
    where: { id, userId },
  });
}

export async function listTimelineFilterOptions(userId: string) {
  const events = await prisma.timelineEvent.findMany({
    where: { userId },
    select: {
      periodLabel: true,
      relatedCivilisations: true,
    },
  });

  const periods = new Set<string>();
  const civilisations = new Set<string>();
  for (const event of events) {
    if (event.periodLabel) periods.add(event.periodLabel);
    for (const item of event.relatedCivilisations) civilisations.add(item);
  }

  return {
    periods: [...periods].sort(),
    civilisations: [...civilisations].sort(),
  };
}
