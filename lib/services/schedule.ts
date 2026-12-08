import type { ActivityStatus } from "@prisma/client";

export type SimpleRecurrence = {
  frequency: "DAILY" | "WEEKLY";
  /** For WEEKLY: 0=Sun … 6=Sat */
  daysOfWeek?: number[];
  until?: string; // ISO date
};

export function encodeRecurrence(rule: SimpleRecurrence): string {
  return JSON.stringify(rule);
}

export function decodeRecurrence(raw?: string | null): SimpleRecurrence | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as SimpleRecurrence;
    if (parsed.frequency !== "DAILY" && parsed.frequency !== "WEEKLY") return null;
    return parsed;
  } catch {
    return null;
  }
}

export function startOfDay(date: Date): Date {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

export function endOfDay(date: Date): Date {
  const d = new Date(date);
  d.setHours(23, 59, 59, 999);
  return d;
}

export function addDays(date: Date, days: number): Date {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

function sameTimeOnDate(template: Date, day: Date): Date {
  const result = new Date(day);
  result.setHours(
    template.getHours(),
    template.getMinutes(),
    template.getSeconds(),
    template.getMilliseconds(),
  );
  return result;
}

/**
 * Expand a recurring series into concrete occurrences within [rangeStart, rangeEnd].
 * Simple rule set only: DAILY or WEEKLY with optional daysOfWeek.
 */
export function expandRecurrence(args: {
  startsAt: Date;
  endsAt: Date;
  recurrenceRule?: string | null;
  rangeStart: Date;
  rangeEnd: Date;
}): Array<{ startsAt: Date; endsAt: Date }> {
  const rule = decodeRecurrence(args.recurrenceRule);
  const durationMs = args.endsAt.getTime() - args.startsAt.getTime();
  if (!rule) {
    if (args.endsAt < args.rangeStart || args.startsAt > args.rangeEnd) return [];
    return [{ startsAt: args.startsAt, endsAt: args.endsAt }];
  }

  const until = rule.until ? endOfDay(new Date(rule.until)) : args.rangeEnd;
  const hardEnd = until < args.rangeEnd ? until : args.rangeEnd;
  const occurrences: Array<{ startsAt: Date; endsAt: Date }> = [];

  let cursor = startOfDay(args.startsAt);
  const rangeStartDay = startOfDay(args.rangeStart);

  // Walk day-by-day from series start (capped)
  let guard = 0;
  while (cursor <= hardEnd && guard < 400) {
    guard += 1;
    const includeDay =
      rule.frequency === "DAILY"
        ? true
        : (rule.daysOfWeek ?? [args.startsAt.getDay()]).includes(cursor.getDay());

    if (includeDay && cursor >= rangeStartDay) {
      const startsAt = sameTimeOnDate(args.startsAt, cursor);
      const endsAt = new Date(startsAt.getTime() + durationMs);
      if (endsAt >= args.rangeStart && startsAt <= args.rangeEnd) {
        occurrences.push({ startsAt, endsAt });
      }
    }

    cursor = addDays(cursor, 1);
  }

  return occurrences;
}

export function nextStatusAfterDrag(
  current: ActivityStatus,
  moved: boolean,
): ActivityStatus {
  if (!moved) return current;
  if (current === "COMPLETED" || current === "CANCELLED") return current;
  return "RESCHEDULED";
}

export function markMissedIfPast(
  status: ActivityStatus,
  endsAt: Date,
  now: Date = new Date(),
): ActivityStatus {
  if (status !== "PENDING" && status !== "RESCHEDULED") return status;
  if (endsAt.getTime() < now.getTime()) return "MISSED";
  return status;
}
