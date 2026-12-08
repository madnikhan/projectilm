/** Date key as YYYY-MM-DD in UTC (analytics/streak consistency). */
export function toDayKey(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function parseDayKey(key: string): Date {
  return new Date(`${key}T00:00:00.000Z`);
}

export function addDaysKey(key: string, days: number): string {
  const date = parseDayKey(key);
  date.setUTCDate(date.getUTCDate() + days);
  return toDayKey(date);
}

/**
 * Compute streak ending on `todayKey` (or yesterday if today has no activity yet).
 * Qualifying days are provided as a sorted/unsorted set of day keys.
 */
export function computeStreak(
  qualifyingDayKeys: Iterable<string>,
  todayKey: string = toDayKey(new Date()),
): { current: number; longest: number } {
  const days = new Set(qualifyingDayKeys);
  if (days.size === 0) return { current: 0, longest: 0 };

  let cursor = todayKey;
  if (!days.has(cursor)) {
    cursor = addDaysKey(todayKey, -1);
  }

  let current = 0;
  while (days.has(cursor)) {
    current += 1;
    cursor = addDaysKey(cursor, -1);
  }

  const sorted = [...days].sort();
  let longest = 0;
  let run = 0;
  let prev: string | null = null;
  for (const key of sorted) {
    if (prev && addDaysKey(prev, 1) === key) {
      run += 1;
    } else {
      run = 1;
    }
    longest = Math.max(longest, run);
    prev = key;
  }

  return { current, longest: Math.max(longest, current) };
}
