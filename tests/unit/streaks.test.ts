import { describe, expect, it } from "vitest";
import { addDaysKey, computeStreak, toDayKey } from "@/lib/services/streaks";

describe("computeStreak", () => {
  it("returns zeros for empty activity", () => {
    expect(computeStreak([], "2027-01-10")).toEqual({ current: 0, longest: 0 });
  });

  it("counts consecutive days ending today", () => {
    const days = ["2027-01-08", "2027-01-09", "2027-01-10"];
    expect(computeStreak(days, "2027-01-10")).toEqual({
      current: 3,
      longest: 3,
    });
  });

  it("allows streak to continue from yesterday if today is empty", () => {
    const days = ["2027-01-08", "2027-01-09"];
    expect(computeStreak(days, "2027-01-10")).toEqual({
      current: 2,
      longest: 2,
    });
  });

  it("tracks longest separately from current", () => {
    const days = [
      "2027-01-01",
      "2027-01-02",
      "2027-01-03",
      "2027-01-04",
      "2027-01-08",
      "2027-01-09",
    ];
    expect(computeStreak(days, "2027-01-09")).toEqual({
      current: 2,
      longest: 4,
    });
  });

  it("helpers round-trip day keys", () => {
    const key = toDayKey(new Date("2027-06-15T15:00:00.000Z"));
    expect(key).toBe("2027-06-15");
    expect(addDaysKey(key, 1)).toBe("2027-06-16");
  });
});
