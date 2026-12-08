import type { XpReason } from "@prisma/client";

/** Meaningful event awards only — never timer ticks or session start. */
export const XP_AWARDS: Record<XpReason, number> = {
  LESSON_COMPLETED: 40,
  ACTIVITY_COMPLETED: 15,
  QUIZ_PASSED: 30,
  REVIEW_COMPLETED: 8,
  RESEARCH_MILESTONE: 50,
  STREAK_BONUS: 25,
  MANUAL_ADJUSTMENT: 0,
};

/** Completed study sessions alone do not award XP (anti-idle-farm). */
export const AWARD_XP_ON_SESSION_COMPLETE = false;

export const FORBIDDEN_XP_TRIGGERS = [
  "TIMER_TICK",
  "SESSION_START",
  "SESSION_PAUSE",
  "SESSION_RESUME",
  "SESSION_RUNNING",
] as const;

export type ForbiddenXpTrigger = (typeof FORBIDDEN_XP_TRIGGERS)[number];

export function isForbiddenXpTrigger(trigger: string): boolean {
  return (FORBIDDEN_XP_TRIGGERS as readonly string[]).includes(trigger);
}

export function xpForReason(reason: XpReason): number {
  return XP_AWARDS[reason] ?? 0;
}

/** Level thresholds: cumulative XP required to reach each level. */
export function xpRequiredForLevel(level: number): number {
  if (level <= 1) return 0;
  // Soft curve: 100, 250, 450, 700, 1000...
  let total = 0;
  for (let l = 2; l <= level; l += 1) {
    total += 50 + (l - 1) * 50;
  }
  return total;
}

export function levelFromTotalXp(totalXp: number): number {
  const xp = Math.max(0, totalXp);
  let level = 1;
  while (xpRequiredForLevel(level + 1) <= xp) {
    level += 1;
    if (level > 200) break;
  }
  return level;
}

export function levelProgress(totalXp: number): {
  level: number;
  title: string;
  xpIntoLevel: number;
  xpForNext: number;
  percent: number;
} {
  const level = levelFromTotalXp(totalXp);
  const floor = xpRequiredForLevel(level);
  const next = xpRequiredForLevel(level + 1);
  const xpIntoLevel = Math.max(0, totalXp - floor);
  const xpForNext = Math.max(1, next - floor);
  const percent = Math.min(100, Math.round((xpIntoLevel / xpForNext) * 100));
  return {
    level,
    title: levelTitle(level),
    xpIntoLevel,
    xpForNext,
    percent,
  };
}

export function levelTitle(level: number): string {
  if (level < 3) return "Beginner";
  if (level < 6) return "Student";
  if (level < 10) return "Scholar";
  if (level < 15) return "Researcher";
  return "Master";
}

export function canGrantXp(args: {
  reason: XpReason;
  trigger?: string;
  amount?: number;
}): { ok: true; amount: number } | { ok: false; error: string } {
  if (args.trigger && isForbiddenXpTrigger(args.trigger)) {
    return { ok: false, error: "XP cannot be granted for timer/session idle triggers." };
  }
  if (args.reason === "MANUAL_ADJUSTMENT") {
    const amount = args.amount ?? 0;
    if (amount === 0) return { ok: false, error: "Manual adjustment amount required." };
    return { ok: true, amount };
  }
  const amount = args.amount ?? xpForReason(args.reason);
  if (amount <= 0) return { ok: false, error: "No XP configured for this reason." };
  return { ok: true, amount };
}

/** Quiz pass threshold (70%). */
export const QUIZ_PASS_SCORE = 0.7;
