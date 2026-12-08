import { describe, expect, it } from "vitest";
import { applySrsRating, SRS_LADDER } from "@/lib/services/srs";

describe("applySrsRating", () => {
  const now = new Date("2027-01-01T12:00:00.000Z");

  it("exposes the expected ladder", () => {
    expect([...SRS_LADDER]).toEqual([1, 3, 7, 14, 30]);
  });

  it("AGAIN resets toward 1 day and clears repetitions", () => {
    const result = applySrsRating(
      { intervalDays: 14, easeFactor: 2.5, repetitions: 4 },
      "AGAIN",
      now,
    );
    expect(result.intervalDays).toBe(1);
    expect(result.repetitions).toBe(0);
    expect(result.dueAt.toISOString().startsWith("2027-01-02")).toBe(true);
  });

  it("HARD steps down the ladder", () => {
    const result = applySrsRating(
      { intervalDays: 14, easeFactor: 2.5, repetitions: 3 },
      "HARD",
      now,
    );
    expect(result.intervalDays).toBe(7);
    expect(result.repetitions).toBe(4);
  });

  it("GOOD advances to the next ladder step", () => {
    expect(
      applySrsRating({ intervalDays: 1, easeFactor: 2.5, repetitions: 0 }, "GOOD", now)
        .intervalDays,
    ).toBe(3);
    expect(
      applySrsRating({ intervalDays: 3, easeFactor: 2.5, repetitions: 1 }, "GOOD", now)
        .intervalDays,
    ).toBe(7);
    expect(
      applySrsRating({ intervalDays: 14, easeFactor: 2.5, repetitions: 3 }, "GOOD", now)
        .intervalDays,
    ).toBe(30);
  });

  it("EASY can extend beyond 30 days", () => {
    const fromFourteen = applySrsRating(
      { intervalDays: 14, easeFactor: 2.5, repetitions: 3 },
      "EASY",
      now,
    );
    expect(fromFourteen.intervalDays).toBeGreaterThanOrEqual(30);

    const fromThirty = applySrsRating(
      { intervalDays: 30, easeFactor: 2.5, repetitions: 4 },
      "EASY",
      now,
    );
    expect(fromThirty.intervalDays).toBeGreaterThan(30);
  });
});
