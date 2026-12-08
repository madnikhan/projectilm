export type TimerSessionSnapshot = {
  startedAt: Date | string;
  pausedMs: number;
  lastPausedAt?: Date | string | null;
  endedAt?: Date | string | null;
  status: "RUNNING" | "PAUSED" | "COMPLETED" | "CANCELLED";
  activeMs?: number | null;
};

function toDate(value: Date | string): Date {
  return value instanceof Date ? value : new Date(value);
}

/** Active study duration in milliseconds. Paused time never counts. */
export function computeActiveMs(
  session: TimerSessionSnapshot,
  now: Date = new Date(),
): number {
  if (session.status === "COMPLETED" || session.status === "CANCELLED") {
    if (typeof session.activeMs === "number") {
      return Math.max(0, session.activeMs);
    }
    if (session.endedAt) {
      const ended = toDate(session.endedAt).getTime();
      const started = toDate(session.startedAt).getTime();
      return Math.max(0, ended - started - session.pausedMs);
    }
    return 0;
  }

  const started = toDate(session.startedAt).getTime();
  const pausedMs = Math.max(0, session.pausedMs);

  if (session.status === "PAUSED") {
    const pausedAt = session.lastPausedAt
      ? toDate(session.lastPausedAt).getTime()
      : now.getTime();
    return Math.max(0, pausedAt - started - pausedMs);
  }

  // RUNNING
  return Math.max(0, now.getTime() - started - pausedMs);
}

export function computeActiveMinutes(
  session: TimerSessionSnapshot,
  now: Date = new Date(),
): number {
  return Math.floor(computeActiveMs(session, now) / 60_000);
}

export function applyPause(
  session: TimerSessionSnapshot,
  at: Date = new Date(),
): TimerSessionSnapshot {
  if (session.status !== "RUNNING") return session;
  return {
    ...session,
    status: "PAUSED",
    lastPausedAt: at,
  };
}

export function applyResume(
  session: TimerSessionSnapshot,
  at: Date = new Date(),
): TimerSessionSnapshot {
  if (session.status !== "PAUSED" || !session.lastPausedAt) return session;
  const pauseStarted = toDate(session.lastPausedAt).getTime();
  const additional = Math.max(0, at.getTime() - pauseStarted);
  return {
    ...session,
    status: "RUNNING",
    pausedMs: session.pausedMs + additional,
    lastPausedAt: null,
  };
}

export function applyComplete(
  session: TimerSessionSnapshot,
  at: Date = new Date(),
): TimerSessionSnapshot {
  let current = session;
  if (current.status === "PAUSED") {
    // Freeze active time at lastPausedAt; do not add remaining pause to pausedMs for duration,
    // computeActiveMs already excludes time after lastPausedAt while PAUSED.
    current = { ...current };
  }
  const activeMs = computeActiveMs(current, at);
  return {
    ...current,
    status: "COMPLETED",
    endedAt: at,
    activeMs,
    lastPausedAt: null,
  };
}

export function applyCancel(
  session: TimerSessionSnapshot,
  at: Date = new Date(),
): TimerSessionSnapshot {
  const activeMs = computeActiveMs(session, at);
  return {
    ...session,
    status: "CANCELLED",
    endedAt: at,
    activeMs,
    lastPausedAt: null,
  };
}

export function formatDuration(ms: number): string {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  if (hours > 0) {
    return `${hours}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  }
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

export type TimerModeConfig = {
  mode: "STOPWATCH" | "POMODORO" | "DEEP_WORK" | "CUSTOM";
  focusMinutes: number | null;
  breakMinutes: number | null;
};

export function resolveTimerMode(
  mode: TimerModeConfig["mode"],
  customFocusMinutes?: number,
  customBreakMinutes?: number,
): TimerModeConfig {
  switch (mode) {
    case "POMODORO":
      return { mode, focusMinutes: 25, breakMinutes: 5 };
    case "DEEP_WORK":
      return { mode, focusMinutes: 50, breakMinutes: 10 };
    case "CUSTOM":
      return {
        mode,
        focusMinutes: customFocusMinutes && customFocusMinutes > 0 ? customFocusMinutes : 25,
        breakMinutes: customBreakMinutes && customBreakMinutes > 0 ? customBreakMinutes : 5,
      };
    case "STOPWATCH":
    default:
      return { mode: "STOPWATCH", focusMinutes: null, breakMinutes: null };
  }
}

/** Remaining focus ms for countdown modes; null for stopwatch. */
export function computeRemainingFocusMs(
  session: TimerSessionSnapshot & { focusMinutes?: number | null },
  now: Date = new Date(),
): number | null {
  if (!session.focusMinutes || session.focusMinutes <= 0) return null;
  const target = session.focusMinutes * 60_000;
  return Math.max(0, target - computeActiveMs(session, now));
}
