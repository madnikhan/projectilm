"use client";

import { create } from "zustand";

export type ActiveTimerSession = {
  id: string;
  status: "RUNNING" | "PAUSED";
  timerMode: "STOPWATCH" | "POMODORO" | "DEEP_WORK" | "CUSTOM";
  focusMinutes: number | null;
  breakMinutes: number | null;
  startedAt: string;
  pausedMs: number;
  lastPausedAt: string | null;
  subjectName?: string | null;
  lessonName?: string | null;
  scheduleActivityTitle?: string | null;
  notes?: string | null;
};

type TimerStore = {
  session: ActiveTimerSession | null;
  nowMs: number;
  setSession: (session: ActiveTimerSession | null) => void;
  tick: () => void;
};

export const useTimerStore = create<TimerStore>((set) => ({
  session: null,
  nowMs: Date.now(),
  setSession: (session) => set({ session, nowMs: Date.now() }),
  tick: () => set({ nowMs: Date.now() }),
}));

const STORAGE_KEY = "ilm-active-session-id";

export function persistSessionId(id: string | null) {
  if (typeof window === "undefined") return;
  if (!id) {
    window.localStorage.removeItem(STORAGE_KEY);
    return;
  }
  window.localStorage.setItem(STORAGE_KEY, id);
}

export function readPersistedSessionId() {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(STORAGE_KEY);
}
