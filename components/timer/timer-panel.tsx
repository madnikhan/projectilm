"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Pause, Play, RotateCcw, Square } from "lucide-react";
import { toast } from "sonner";
import {
  cancelStudySession,
  pauseStudySession,
  resumeStudySession,
  startStudySession,
  stopStudySession,
  updateSessionNotes,
} from "@/lib/actions/timer";
import {
  computeActiveMs,
  computeRemainingFocusMs,
  formatDuration,
} from "@/lib/services/timer";
import {
  persistSessionId,
  useTimerStore,
  type ActiveTimerSession,
} from "@/hooks/use-timer-store";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type TimerPanelProps = {
  initialSession: ActiveTimerSession | null;
  subjects: Array<{ id: string; name: string }>;
  lessons: Array<{
    id: string;
    name: string;
    moduleId: string;
    module: {
      courseId: string;
      name: string;
      course: { subjectId: string; name: string };
    };
  }>;
  activities: Array<{ id: string; title: string; startsAt: string }>;
  dailyTargetMinutes: number;
  studiedMinutesToday: number;
};

export function TimerPanel({
  initialSession,
  subjects,
  lessons,
  activities,
  dailyTargetMinutes,
  studiedMinutesToday,
}: TimerPanelProps) {
  const router = useRouter();
  const { session, nowMs, setSession, tick } = useTimerStore();
  const [pending, startTransition] = useTransition();
  const [mode, setMode] = useState<"STOPWATCH" | "POMODORO" | "DEEP_WORK" | "CUSTOM">(
    "POMODORO",
  );
  const [customFocus, setCustomFocus] = useState("25");
  const [customBreak, setCustomBreak] = useState("5");
  const [subjectId, setSubjectId] = useState("");
  const [lessonId, setLessonId] = useState("");
  const [scheduleActivityId, setScheduleActivityId] = useState("");
  const [notes, setNotes] = useState(initialSession?.notes ?? "");

  useEffect(() => {
    setSession(initialSession);
    persistSessionId(initialSession?.id ?? null);
    setNotes(initialSession?.notes ?? "");
  }, [initialSession, setSession]);

  useEffect(() => {
    const id = window.setInterval(() => tick(), 250);
    return () => window.clearInterval(id);
  }, [tick]);

  const active = session;
  const displayMs = useMemo(() => {
    if (!active) return 0;
    if (active.focusMinutes) {
      return (
        computeRemainingFocusMs(
          {
            startedAt: active.startedAt,
            pausedMs: active.pausedMs,
            lastPausedAt: active.lastPausedAt,
            status: active.status,
            focusMinutes: active.focusMinutes,
          },
          new Date(nowMs),
        ) ?? 0
      );
    }
    return computeActiveMs(
      {
        startedAt: active.startedAt,
        pausedMs: active.pausedMs,
        lastPausedAt: active.lastPausedAt,
        status: active.status,
      },
      new Date(nowMs),
    );
  }, [active, nowMs]);

  const elapsedMs = useMemo(() => {
    if (!active) return 0;
    return computeActiveMs(
      {
        startedAt: active.startedAt,
        pausedMs: active.pausedMs,
        lastPausedAt: active.lastPausedAt,
        status: active.status,
      },
      new Date(nowMs),
    );
  }, [active, nowMs]);

  const progress = active?.focusMinutes
    ? Math.min(100, (elapsedMs / (active.focusMinutes * 60_000)) * 100)
    : Math.min(100, (studiedMinutesToday / dailyTargetMinutes) * 100);

  const selectedLesson = lessons.find((lesson) => lesson.id === lessonId);

  function start() {
    startTransition(async () => {
      const clientSessionKey =
        typeof crypto !== "undefined" && "randomUUID" in crypto
          ? crypto.randomUUID()
          : `session-${Date.now()}`;

      const result = await startStudySession({
        timerMode: mode,
        customFocusMinutes: mode === "CUSTOM" ? Number(customFocus) : undefined,
        customBreakMinutes: mode === "CUSTOM" ? Number(customBreak) : undefined,
        subjectId: subjectId || selectedLesson?.module.course.subjectId || null,
        courseId: selectedLesson?.module.courseId || null,
        moduleId: selectedLesson?.moduleId || null,
        lessonId: lessonId || null,
        scheduleActivityId: scheduleActivityId || null,
        notes,
        clientSessionKey,
      });

      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success("Session started");
      persistSessionId(result.data.id);
      router.refresh();
    });
  }

  function pause() {
    if (!active) return;
    startTransition(async () => {
      const result = await pauseStudySession(active.id);
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      router.refresh();
    });
  }

  function resume() {
    if (!active) return;
    startTransition(async () => {
      const result = await resumeStudySession(active.id);
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      router.refresh();
    });
  }

  function stop() {
    if (!active) return;
    startTransition(async () => {
      if (notes !== (active.notes ?? "")) {
        await updateSessionNotes(active.id, notes);
      }
      const result = await stopStudySession(active.id);
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      persistSessionId(null);
      toast.success("Session saved");
      router.refresh();
    });
  }

  function reset() {
    if (!active) return;
    if (!window.confirm("Cancel this session without counting it as completed study?")) {
      return;
    }
    startTransition(async () => {
      const result = await cancelStudySession(active.id);
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      persistSessionId(null);
      toast.success("Session cancelled");
      router.refresh();
    });
  }

  const radius = 96;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (progress / 100) * circumference;

  return (
    <div className="mx-auto grid w-full max-w-5xl gap-4 lg:grid-cols-[1.2fr_0.8fr]">
      <Card className="shadow-none">
        <CardHeader>
          <CardTitle className="text-base">
            {active ? `${active.timerMode.replaceAll("_", " ")} · ${active.status}` : "Study Timer"}
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col items-center gap-6">
          <div className="relative size-56">
            <svg className="size-56 -rotate-90" viewBox="0 0 240 240" aria-hidden>
              <circle
                cx="120"
                cy="120"
                r={radius}
                fill="none"
                stroke="currentColor"
                strokeWidth="12"
                className="text-border"
              />
              <circle
                cx="120"
                cy="120"
                r={radius}
                fill="none"
                stroke="currentColor"
                strokeWidth="12"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={offset}
                className="text-primary transition-[stroke-dashoffset] duration-300"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
                {active?.focusMinutes ? "Focus" : "Elapsed"}
              </p>
              <p className="font-display text-5xl tabular-nums tracking-tight">
                {formatDuration(displayMs)}
              </p>
              {active?.focusMinutes ? (
                <p className="mt-1 text-xs text-muted-foreground">
                  Elapsed {formatDuration(elapsedMs)}
                </p>
              ) : null}
            </div>
          </div>

          <div className="w-full max-w-sm space-y-2 text-center">
            <p className="text-sm text-muted-foreground">
              Today {studiedMinutesToday} / {dailyTargetMinutes} min
            </p>
            <div className="h-2 overflow-hidden rounded-full bg-muted">
              <div
                className="h-full bg-success transition-all"
                style={{
                  width: `${Math.min(100, (studiedMinutesToday / dailyTargetMinutes) * 100)}%`,
                }}
              />
            </div>
          </div>

          <div className="flex flex-wrap justify-center gap-2">
            {!active ? (
              <Button type="button" size="lg" onClick={start} disabled={pending}>
                <Play className="size-4 fill-current" />
                Start
              </Button>
            ) : active.status === "RUNNING" ? (
              <Button type="button" size="lg" variant="secondary" onClick={pause} disabled={pending}>
                <Pause className="size-4" />
                Pause
              </Button>
            ) : (
              <Button type="button" size="lg" onClick={resume} disabled={pending}>
                <Play className="size-4 fill-current" />
                Resume
              </Button>
            )}
            {active ? (
              <>
                <Button type="button" size="lg" onClick={stop} disabled={pending}>
                  <Square className="size-4 fill-current" />
                  Stop
                </Button>
                <Button type="button" size="lg" variant="outline" onClick={reset} disabled={pending}>
                  <RotateCcw className="size-4" />
                  Reset
                </Button>
              </>
            ) : null}
          </div>

          {active ? (
            <p className="text-center text-sm text-muted-foreground">
              {[active.subjectName, active.lessonName, active.scheduleActivityTitle]
                .filter(Boolean)
                .join(" · ") || "No linked context"}
            </p>
          ) : null}
        </CardContent>
      </Card>

      <Card className="shadow-none">
        <CardHeader>
          <CardTitle className="text-base">Session setup</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Mode</Label>
            <div className="grid grid-cols-2 gap-2">
              {(
                [
                  ["STOPWATCH", "Stopwatch"],
                  ["POMODORO", "Pomodoro 25/5"],
                  ["DEEP_WORK", "Deep Work 50/10"],
                  ["CUSTOM", "Custom"],
                ] as const
              ).map(([value, label]) => (
                <Button
                  key={value}
                  type="button"
                  size="sm"
                  variant={mode === value ? "default" : "outline"}
                  disabled={!!active}
                  onClick={() => setMode(value)}
                >
                  {label}
                </Button>
              ))}
            </div>
          </div>

          {mode === "CUSTOM" && !active ? (
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="focus">Focus minutes</Label>
                <Input
                  id="focus"
                  type="number"
                  min={1}
                  value={customFocus}
                  onChange={(e) => setCustomFocus(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="break">Break minutes</Label>
                <Input
                  id="break"
                  type="number"
                  min={1}
                  value={customBreak}
                  onChange={(e) => setCustomBreak(e.target.value)}
                />
              </div>
            </div>
          ) : null}

          <div className="space-y-1.5">
            <Label htmlFor="subject">Subject</Label>
            <select
              id="subject"
              value={subjectId}
              disabled={!!active}
              onChange={(e) => setSubjectId(e.target.value)}
              className="h-9 w-full rounded-xl border border-input bg-background px-3 text-sm"
            >
              <option value="">Optional</option>
              {subjects.map((subject) => (
                <option key={subject.id} value={subject.id}>
                  {subject.name}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="lesson">Lesson</Label>
            <select
              id="lesson"
              value={lessonId}
              disabled={!!active}
              onChange={(e) => setLessonId(e.target.value)}
              className="h-9 w-full rounded-xl border border-input bg-background px-3 text-sm"
            >
              <option value="">Optional</option>
              {lessons.map((lesson) => (
                <option key={lesson.id} value={lesson.id}>
                  {lesson.module.course.name} / {lesson.module.name} / {lesson.name}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="activity">Schedule activity</Label>
            <select
              id="activity"
              value={scheduleActivityId}
              disabled={!!active}
              onChange={(e) => setScheduleActivityId(e.target.value)}
              className="h-9 w-full rounded-xl border border-input bg-background px-3 text-sm"
            >
              <option value="">Optional</option>
              {activities.map((activity) => (
                <option key={activity.id} value={activity.id}>
                  {activity.title}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="notes">Session notes</Label>
            <textarea
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="min-h-24 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
            />
          </div>

          <p className="text-xs text-muted-foreground">
            Elapsed time uses server timestamps. Paused time never counts toward study analytics.
            Refreshing the page restores the active session.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
