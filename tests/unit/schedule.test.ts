import { describe, expect, it } from "vitest";
import {
  encodeRecurrence,
  expandRecurrence,
  markMissedIfPast,
  nextStatusAfterDrag,
} from "@/lib/services/schedule";

describe("expandRecurrence", () => {
  it("returns single occurrence without recurrence", () => {
    const startsAt = new Date("2027-01-01T09:00:00");
    const endsAt = new Date("2027-01-01T10:00:00");
    const result = expandRecurrence({
      startsAt,
      endsAt,
      rangeStart: new Date("2027-01-01T00:00:00"),
      rangeEnd: new Date("2027-01-07T23:59:59"),
    });
    expect(result).toHaveLength(1);
  });

  it("expands weekly days within range", () => {
    const startsAt = new Date("2027-01-01T05:00:00"); // Friday
    const endsAt = new Date("2027-01-01T06:00:00");
    const result = expandRecurrence({
      startsAt,
      endsAt,
      recurrenceRule: encodeRecurrence({
        frequency: "WEEKLY",
        daysOfWeek: [5], // Friday
      }),
      rangeStart: new Date("2027-01-01T00:00:00"),
      rangeEnd: new Date("2027-01-21T23:59:59"),
    });
    expect(result.length).toBeGreaterThanOrEqual(3);
    expect(result.every((item) => item.startsAt.getDay() === 5)).toBe(true);
  });
});

describe("status helpers", () => {
  it("marks pending past activities as missed", () => {
    expect(
      markMissedIfPast("PENDING", new Date("2026-01-01T10:00:00"), new Date("2027-01-01")),
    ).toBe("MISSED");
    expect(
      markMissedIfPast("COMPLETED", new Date("2026-01-01T10:00:00"), new Date("2027-01-01")),
    ).toBe("COMPLETED");
  });

  it("marks drag as rescheduled when appropriate", () => {
    expect(nextStatusAfterDrag("PENDING", true)).toBe("RESCHEDULED");
    expect(nextStatusAfterDrag("COMPLETED", true)).toBe("COMPLETED");
    expect(nextStatusAfterDrag("PENDING", false)).toBe("PENDING");
  });
});
