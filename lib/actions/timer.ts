"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import {
  applyCancel,
  applyComplete,
  applyPause,
  applyResume,
  resolveTimerMode,
} from "@/lib/services/timer";
import { startTimerSchema } from "@/lib/validations/timer";

export type ActionResult<T = undefined> =
  | { ok: true; data: T }
  | { ok: false; error: string };

function revalidateTimer() {
  revalidatePath("/timer");
  revalidatePath("/");
  revalidatePath("/schedule");
}

async function getOwnedSession(userId: string, sessionId: string) {
  return prisma.studySession.findFirst({
    where: { id: sessionId, userId },
  });
}

export async function startStudySession(
  input: unknown,
): Promise<ActionResult<{ id: string }>> {
  const user = await requireUser();
  const parsed = startTimerSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Invalid timer start payload." };

  const active = await prisma.studySession.findFirst({
    where: {
      userId: user.id,
      status: { in: ["RUNNING", "PAUSED"] },
    },
  });
  if (active) {
    return {
      ok: false,
      error: "An active study session already exists. Pause/stop it first.",
    };
  }

  const mode = resolveTimerMode(
    parsed.data.timerMode,
    parsed.data.customFocusMinutes,
    parsed.data.customBreakMinutes,
  );

  try {
    const session = await prisma.studySession.create({
      data: {
        userId: user.id,
        status: "RUNNING",
        timerMode: mode.mode,
        focusMinutes: mode.focusMinutes,
        breakMinutes: mode.breakMinutes,
        startedAt: new Date(),
        pausedMs: 0,
        subjectId: parsed.data.subjectId || null,
        courseId: parsed.data.courseId || null,
        moduleId: parsed.data.moduleId || null,
        lessonId: parsed.data.lessonId || null,
        researchProjectId: parsed.data.researchProjectId || null,
        scheduleActivityId: parsed.data.scheduleActivityId || null,
        notes: parsed.data.notes || null,
        clientSessionKey: parsed.data.clientSessionKey || null,
      },
    });

    revalidateTimer();
    return { ok: true, data: { id: session.id } };
  } catch {
    return {
      ok: false,
      error: "Could not start session. Another active session may already exist.",
    };
  }
}

export async function pauseStudySession(
  sessionId: string,
): Promise<ActionResult> {
  const user = await requireUser();
  const existing = await getOwnedSession(user.id, sessionId);
  if (!existing) return { ok: false, error: "Session not found." };
  if (existing.status !== "RUNNING") {
    return { ok: false, error: "Only a running session can be paused." };
  }

  const next = applyPause(existing, new Date());
  await prisma.studySession.update({
    where: { id: sessionId },
    data: {
      status: "PAUSED",
      lastPausedAt: next.lastPausedAt as Date,
    },
  });

  revalidateTimer();
  return { ok: true, data: undefined };
}

export async function resumeStudySession(
  sessionId: string,
): Promise<ActionResult> {
  const user = await requireUser();
  const existing = await getOwnedSession(user.id, sessionId);
  if (!existing) return { ok: false, error: "Session not found." };
  if (existing.status !== "PAUSED") {
    return { ok: false, error: "Only a paused session can be resumed." };
  }

  const next = applyResume(existing, new Date());
  await prisma.studySession.update({
    where: { id: sessionId },
    data: {
      status: "RUNNING",
      pausedMs: next.pausedMs,
      lastPausedAt: null,
    },
  });

  revalidateTimer();
  return { ok: true, data: undefined };
}

export async function stopStudySession(
  sessionId: string,
): Promise<ActionResult<{ activeMs: number }>> {
  const user = await requireUser();
  const existing = await getOwnedSession(user.id, sessionId);
  if (!existing) return { ok: false, error: "Session not found." };
  if (existing.status !== "RUNNING" && existing.status !== "PAUSED") {
    return { ok: false, error: "Session is already closed." };
  }

  const next = applyComplete(existing, new Date());
  const activeMs = next.activeMs ?? 0;
  const activeMinutes = Math.max(0, Math.round(activeMs / 60_000));

  await prisma.$transaction(async (tx) => {
    await tx.studySession.update({
      where: { id: sessionId },
      data: {
        status: "COMPLETED",
        endedAt: next.endedAt as Date,
        activeMs,
        pausedMs: next.pausedMs,
        lastPausedAt: null,
      },
    });

    if (existing.scheduleActivityId && activeMinutes > 0) {
      const activity = await tx.scheduleActivity.findFirst({
        where: { id: existing.scheduleActivityId, userId: user.id },
      });
      if (activity) {
        await tx.scheduleActivity.update({
          where: { id: activity.id },
          data: {
            actualMinutes: (activity.actualMinutes ?? 0) + activeMinutes,
            status: "COMPLETED",
          },
        });
      }
    }

    if (existing.lessonId && activeMinutes > 0) {
      await tx.lessonProgress.upsert({
        where: {
          userId_lessonId: { userId: user.id, lessonId: existing.lessonId },
        },
        create: {
          userId: user.id,
          lessonId: existing.lessonId,
          status: "IN_PROGRESS",
          actualMinutes: activeMinutes,
        },
        update: {
          actualMinutes: { increment: activeMinutes },
          status: "IN_PROGRESS",
        },
      });
    }
  });

  // Session complete updates streak/progress only — no XP for idle/timer alone (ADR-010).
  const {
    AWARD_XP_ON_SESSION_COMPLETE,
    refreshUserStreak,
    upsertDailyProgress,
  } = await import("@/lib/gamification/grant");
  if (activeMinutes > 0) {
    await upsertDailyProgress(user.id, new Date(), activeMinutes);
    await refreshUserStreak(user.id);
  }
  void AWARD_XP_ON_SESSION_COMPLETE;

  revalidateTimer();
  revalidatePath("/analytics");
  return { ok: true, data: { activeMs } };
}

export async function cancelStudySession(sessionId: string): Promise<ActionResult> {
  const user = await requireUser();
  const existing = await getOwnedSession(user.id, sessionId);
  if (!existing) return { ok: false, error: "Session not found." };
  if (existing.status !== "RUNNING" && existing.status !== "PAUSED") {
    return { ok: false, error: "Session is already closed." };
  }

  const next = applyCancel(existing, new Date());
  await prisma.studySession.update({
    where: { id: sessionId },
    data: {
      status: "CANCELLED",
      endedAt: next.endedAt as Date,
      activeMs: next.activeMs ?? 0,
      lastPausedAt: null,
    },
  });

  revalidateTimer();
  return { ok: true, data: undefined };
}

export async function updateSessionNotes(
  sessionId: string,
  notes: string,
): Promise<ActionResult> {
  const user = await requireUser();
  const existing = await getOwnedSession(user.id, sessionId);
  if (!existing) return { ok: false, error: "Session not found." };

  await prisma.studySession.update({
    where: { id: sessionId },
    data: { notes: notes.trim() || null },
  });

  revalidateTimer();
  return { ok: true, data: undefined };
}
