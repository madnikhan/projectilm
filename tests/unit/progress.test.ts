import { describe, expect, it } from "vitest";
import { rollupCoursePercent, summarizeProgress } from "@/lib/services/progress";

describe("summarizeProgress", () => {
  it("returns zeros for empty input", () => {
    expect(summarizeProgress([])).toEqual({
      total: 0,
      completed: 0,
      inProgress: 0,
      notStarted: 0,
      percent: 0,
    });
  });

  it("counts statuses and rounds percent", () => {
    expect(
      summarizeProgress([
        "COMPLETED",
        "COMPLETED",
        "IN_PROGRESS",
        null,
        undefined,
      ]),
    ).toEqual({
      total: 5,
      completed: 2,
      inProgress: 1,
      notStarted: 2,
      percent: 40,
    });
  });
});

describe("rollupCoursePercent", () => {
  it("averages module percents", () => {
    expect(rollupCoursePercent([100, 50, 0])).toBe(50);
  });

  it("returns 0 for empty modules", () => {
    expect(rollupCoursePercent([])).toBe(0);
  });
});
