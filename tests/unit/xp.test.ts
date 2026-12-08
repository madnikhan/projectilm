import { describe, expect, it } from "vitest";
import {
  AWARD_XP_ON_SESSION_COMPLETE,
  canGrantXp,
  isForbiddenXpTrigger,
  levelFromTotalXp,
  levelProgress,
  xpForReason,
  xpRequiredForLevel,
} from "@/lib/services/xp";

describe("XP anti-abuse rules", () => {
  it("does not award XP for idle timer triggers", () => {
    expect(isForbiddenXpTrigger("TIMER_TICK")).toBe(true);
    expect(isForbiddenXpTrigger("SESSION_START")).toBe(true);
    expect(isForbiddenXpTrigger("SESSION_RUNNING")).toBe(true);
    expect(
      canGrantXp({ reason: "LESSON_COMPLETED", trigger: "TIMER_TICK" }).ok,
    ).toBe(false);
  });

  it("keeps session-complete XP disabled by default", () => {
    expect(AWARD_XP_ON_SESSION_COMPLETE).toBe(false);
  });

  it("returns configured amounts for meaningful reasons", () => {
    expect(xpForReason("LESSON_COMPLETED")).toBeGreaterThan(0);
    expect(xpForReason("REVIEW_COMPLETED")).toBeGreaterThan(0);
    expect(xpForReason("QUIZ_PASSED")).toBeGreaterThan(0);
    expect(canGrantXp({ reason: "LESSON_COMPLETED" })).toEqual({
      ok: true,
      amount: xpForReason("LESSON_COMPLETED"),
    });
  });
});

describe("level curve", () => {
  it("starts at level 1 with zero XP", () => {
    expect(levelFromTotalXp(0)).toBe(1);
    expect(xpRequiredForLevel(1)).toBe(0);
  });

  it("advances levels as XP accumulates", () => {
    expect(levelFromTotalXp(xpRequiredForLevel(2))).toBe(2);
    expect(levelFromTotalXp(xpRequiredForLevel(5))).toBe(5);
    const progress = levelProgress(xpRequiredForLevel(3) + 10);
    expect(progress.level).toBe(3);
    expect(progress.xpIntoLevel).toBe(10);
    expect(progress.percent).toBeGreaterThan(0);
  });
});
