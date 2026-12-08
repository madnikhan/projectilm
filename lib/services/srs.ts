export type SrsRating = "AGAIN" | "HARD" | "GOOD" | "EASY";

export const SRS_LADDER = [1, 3, 7, 14, 30] as const;

export type SrsState = {
  intervalDays: number;
  easeFactor: number;
  repetitions: number;
};

export type SrsResult = SrsState & {
  dueAt: Date;
};

function clampEase(ease: number) {
  return Math.min(3.5, Math.max(1.3, ease));
}

function nextLadderInterval(current: number): number {
  for (const step of SRS_LADDER) {
    if (step > current) return step;
  }
  // Beyond ladder: grow by ~1.5× from last rung
  return Math.max(30, Math.round(current * 1.5));
}

function previousLadderInterval(current: number): number {
  const below = [...SRS_LADDER].reverse().find((step) => step < current);
  return below ?? 1;
}

/** Pure SRS transition used by review actions and unit tests. */
export function applySrsRating(
  state: SrsState,
  rating: SrsRating,
  now: Date = new Date(),
): SrsResult {
  let intervalDays = Math.max(1, state.intervalDays || 1);
  let easeFactor = clampEase(state.easeFactor || 2.5);
  let repetitions = Math.max(0, state.repetitions || 0);

  switch (rating) {
    case "AGAIN":
      intervalDays = 1;
      easeFactor = clampEase(easeFactor - 0.2);
      repetitions = 0;
      break;
    case "HARD":
      intervalDays = Math.max(1, previousLadderInterval(intervalDays));
      easeFactor = clampEase(easeFactor - 0.05);
      repetitions += 1;
      break;
    case "GOOD":
      intervalDays = nextLadderInterval(intervalDays);
      repetitions += 1;
      break;
    case "EASY":
      intervalDays = Math.max(
        nextLadderInterval(intervalDays),
        Math.round(nextLadderInterval(intervalDays) * Math.max(1.2, easeFactor / 2)),
      );
      // Easy can extend beyond 30
      if (intervalDays < 30) intervalDays = 30;
      else if (intervalDays === 30) intervalDays = 45;
      easeFactor = clampEase(easeFactor + 0.1);
      repetitions += 1;
      break;
  }

  const dueAt = new Date(now);
  dueAt.setUTCDate(dueAt.getUTCDate() + intervalDays);
  dueAt.setUTCHours(0, 0, 0, 0);

  return { intervalDays, easeFactor, repetitions, dueAt };
}

export function formatIntervalLabel(days: number): string {
  if (days === 1) return "1 day";
  if (days < 14) return `${days} days`;
  if (days < 60) return `${Math.round(days / 7)} weeks`;
  return `${Math.round(days / 30)} months`;
}
