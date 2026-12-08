"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { timelineEventInputSchema } from "@/lib/validations/timeline";

export type ActionResult<T = undefined> =
  | { ok: true; data: T }
  | { ok: false; error: string };

function emptyToNull(value?: string | null) {
  if (!value) return null;
  return value;
}

function parseList(raw?: string | null) {
  if (!raw) return [] as string[];
  return raw
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean)
    .slice(0, 40);
}

function parseOptionalDate(value?: string | null) {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return date;
}

function revalidateTimeline(id?: string) {
  revalidatePath("/timeline");
  revalidatePath("/");
  if (id) revalidatePath(`/timeline/${id}`);
}

export async function createTimelineEvent(
  input: unknown,
): Promise<ActionResult<{ id: string }>> {
  const user = await requireUser();
  const parsed = timelineEventInputSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Invalid timeline event.",
    };
  }

  if (parsed.data.researchProjectId) {
    const project = await prisma.researchProject.findFirst({
      where: { id: parsed.data.researchProjectId, userId: user.id },
    });
    if (!project) return { ok: false, error: "Research project not found." };
  }

  const startDate = parseOptionalDate(parsed.data.startDate);
  if (parsed.data.datePrecision !== "UNKNOWN" && !startDate) {
    return { ok: false, error: "Start date required unless precision is UNKNOWN." };
  }

  const event = await prisma.timelineEvent.create({
    data: {
      userId: user.id,
      title: parsed.data.title,
      description: emptyToNull(parsed.data.description),
      startDate,
      endDate: parseOptionalDate(parsed.data.endDate),
      datePrecision: parsed.data.datePrecision,
      dateConfidence: parsed.data.dateConfidence ?? null,
      dateNote: emptyToNull(parsed.data.dateNote),
      category: parsed.data.category,
      periodLabel: emptyToNull(parsed.data.periodLabel),
      location: emptyToNull(parsed.data.location),
      relatedPeople: parseList(parsed.data.relatedPeople),
      relatedCivilisations: parseList(parsed.data.relatedCivilisations),
      researchProjectId: emptyToNull(parsed.data.researchProjectId),
    },
  });

  revalidateTimeline(event.id);
  return { ok: true, data: { id: event.id } };
}

export async function updateTimelineEvent(
  id: string,
  input: unknown,
): Promise<ActionResult> {
  const user = await requireUser();
  const parsed = timelineEventInputSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Invalid timeline event.",
    };
  }

  const existing = await prisma.timelineEvent.findFirst({
    where: { id, userId: user.id },
  });
  if (!existing) return { ok: false, error: "Event not found." };

  const startDate = parseOptionalDate(parsed.data.startDate);
  if (parsed.data.datePrecision !== "UNKNOWN" && !startDate) {
    return { ok: false, error: "Start date required unless precision is UNKNOWN." };
  }

  await prisma.timelineEvent.update({
    where: { id },
    data: {
      title: parsed.data.title,
      description: emptyToNull(parsed.data.description),
      startDate,
      endDate: parseOptionalDate(parsed.data.endDate),
      datePrecision: parsed.data.datePrecision,
      dateConfidence: parsed.data.dateConfidence ?? null,
      dateNote: emptyToNull(parsed.data.dateNote),
      category: parsed.data.category,
      periodLabel: emptyToNull(parsed.data.periodLabel),
      location: emptyToNull(parsed.data.location),
      relatedPeople: parseList(parsed.data.relatedPeople),
      relatedCivilisations: parseList(parsed.data.relatedCivilisations),
      researchProjectId: emptyToNull(parsed.data.researchProjectId),
    },
  });

  revalidateTimeline(id);
  return { ok: true, data: undefined };
}

export async function deleteTimelineEvent(id: string): Promise<ActionResult> {
  const user = await requireUser();
  const existing = await prisma.timelineEvent.findFirst({
    where: { id, userId: user.id },
  });
  if (!existing) return { ok: false, error: "Event not found." };

  await prisma.timelineEvent.delete({ where: { id } });
  revalidateTimeline();
  return { ok: true, data: undefined };
}
