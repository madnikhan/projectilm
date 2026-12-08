import { describe, expect, it } from "vitest";
import {
  applyCancel,
  applyComplete,
  applyPause,
  applyResume,
  computeActiveMs,
  computeRemainingFocusMs,
  formatDuration,
  resolveTimerMode,
} from "@/lib/services/timer";

describe("computeActiveMs", () => {
  const startedAt = new Date("2027-01-01T10:00:00.000Z");

  it("counts running time minus pauses", () => {
    const now = new Date("2027-01-01T10:30:00.000Z");
    const ms = computeActiveMs(
      {
        startedAt,
        pausedMs: 5 * 60_000,
        status: "RUNNING",
      },
      now,
    );
    expect(ms).toBe(25 * 60_000);
  });

  it("freezes at lastPausedAt while paused", () => {
    const ms = computeActiveMs(
      {
        startedAt,
        pausedMs: 0,
        status: "PAUSED",
        lastPausedAt: new Date("2027-01-01T10:10:00.000Z"),
      },
      new Date("2027-01-01T11:00:00.000Z"),
    );
    expect(ms).toBe(10 * 60_000);
  });

  it("uses frozen activeMs when completed", () => {
    const ms = computeActiveMs({
      startedAt,
      pausedMs: 0,
      status: "COMPLETED",
      endedAt: new Date("2027-01-01T10:20:00.000Z"),
      activeMs: 15 * 60_000,
    });
    expect(ms).toBe(15 * 60_000);
  });
});

describe("pause/resume/complete", () => {
  const startedAt = new Date("2027-01-01T10:00:00.000Z");

  it("accumulates pausedMs on resume", () => {
    const paused = applyPause(
      { startedAt, pausedMs: 0, status: "RUNNING" },
      new Date("2027-01-01T10:10:00.000Z"),
    );
    const resumed = applyResume(paused, new Date("2027-01-01T10:15:00.000Z"));
    expect(resumed.status).toBe("RUNNING");
    expect(resumed.pausedMs).toBe(5 * 60_000);
    expect(resumed.lastPausedAt).toBeNull();
  });

  it("completes with correct activeMs excluding pause", () => {
    const paused = applyPause(
      { startedAt, pausedMs: 0, status: "RUNNING" },
      new Date("2027-01-01T10:10:00.000Z"),
    );
    const resumed = applyResume(paused, new Date("2027-01-01T10:15:00.000Z"));
    const completed = applyComplete(resumed, new Date("2027-01-01T10:25:00.000Z"));
    expect(completed.status).toBe("COMPLETED");
    expect(completed.activeMs).toBe(20 * 60_000);
  });

  it("cancels with active duration snapshot", () => {
    const cancelled = applyCancel(
      { startedAt, pausedMs: 0, status: "RUNNING" },
      new Date("2027-01-01T10:05:00.000Z"),
    );
    expect(cancelled.status).toBe("CANCELLED");
    expect(cancelled.activeMs).toBe(5 * 60_000);
  });
});

describe("modes and formatting", () => {
  it("resolves pomodoro and deep work presets", () => {
    expect(resolveTimerMode("POMODORO")).toEqual({
      mode: "POMODORO",
      focusMinutes: 25,
      breakMinutes: 5,
    });
    expect(resolveTimerMode("DEEP_WORK")).toEqual({
      mode: "DEEP_WORK",
      focusMinutes: 50,
      breakMinutes: 10,
    });
  });

  it("computes remaining focus time", () => {
    const remaining = computeRemainingFocusMs(
      {
        startedAt: new Date("2027-01-01T10:00:00.000Z"),
        pausedMs: 0,
        status: "RUNNING",
        focusMinutes: 25,
      },
      new Date("2027-01-01T10:10:00.000Z"),
    );
    expect(remaining).toBe(15 * 60_000);
  });

  it("formats durations", () => {
    expect(formatDuration(65_000)).toBe("01:05");
    expect(formatDuration(3_661_000)).toBe("1:01:01");
  });
});
