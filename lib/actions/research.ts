"use server";

import { Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import {
  researchFindingInputSchema,
  researchNoteInputSchema,
  researchProjectInputSchema,
  researchQuestionInputSchema,
  sourceInputSchema,
} from "@/lib/validations/research";
import { parseTags } from "@/lib/library/sync-links";

export type ActionResult<T = undefined> =
  | { ok: true; data: T }
  | { ok: false; error: string };

function emptyToNull(value?: string | null) {
  if (!value) return null;
  return value;
}

function revalidateResearch(projectId?: string) {
  revalidatePath("/research");
  revalidatePath("/");
  if (projectId) revalidatePath(`/research/${projectId}`);
}

export async function createResearchProject(
  input: unknown,
): Promise<ActionResult<{ id: string }>> {
  const user = await requireUser();
  const parsed = researchProjectInputSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Invalid project data." };

  const max = await prisma.researchProject.aggregate({
    where: { userId: user.id },
    _max: { sortOrder: true },
  });

  const project = await prisma.researchProject.create({
    data: {
      userId: user.id,
      title: parsed.data.title,
      mainQuestion: parsed.data.mainQuestion,
      objectives: emptyToNull(parsed.data.objectives),
      methodology: emptyToNull(parsed.data.methodology),
      status: parsed.data.status,
      sortOrder: (max._max.sortOrder ?? -1) + 1,
    },
  });

  revalidateResearch(project.id);
  return { ok: true, data: { id: project.id } };
}

export async function updateResearchProject(
  id: string,
  input: unknown,
): Promise<ActionResult> {
  const user = await requireUser();
  const parsed = researchProjectInputSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Invalid project data." };

  const existing = await prisma.researchProject.findFirst({
    where: { id, userId: user.id },
  });
  if (!existing) return { ok: false, error: "Project not found." };

  const conclusion =
    parsed.data.conclusion === undefined
      ? undefined
      : parsed.data.conclusion === null
        ? Prisma.JsonNull
        : (parsed.data.conclusion as Prisma.InputJsonValue);

  await prisma.researchProject.update({
    where: { id },
    data: {
      title: parsed.data.title,
      mainQuestion: parsed.data.mainQuestion,
      objectives: emptyToNull(parsed.data.objectives),
      methodology: emptyToNull(parsed.data.methodology),
      status: parsed.data.status,
      conclusion,
    },
  });

  const milestoneStatuses = new Set([
    "RESEARCHING",
    "ANALYSIS",
    "DRAFTING",
    "COMPLETED",
  ]);
  if (
    milestoneStatuses.has(parsed.data.status) &&
    existing.status !== parsed.data.status
  ) {
    const { grantXp } = await import("@/lib/gamification/grant");
    await grantXp({
      userId: user.id,
      reason: "RESEARCH_MILESTONE",
      refType: "research_status",
      refId: `${id}:${parsed.data.status}`,
    });
  }

  revalidateResearch(id);
  revalidatePath("/analytics");
  return { ok: true, data: undefined };
}

export async function deleteResearchProject(id: string): Promise<ActionResult> {
  const user = await requireUser();
  const existing = await prisma.researchProject.findFirst({
    where: { id, userId: user.id },
  });
  if (!existing) return { ok: false, error: "Project not found." };

  await prisma.researchProject.delete({ where: { id } });
  revalidateResearch();
  return { ok: true, data: undefined };
}

export async function addResearchQuestion(
  input: unknown,
): Promise<ActionResult<{ id: string }>> {
  const user = await requireUser();
  const parsed = researchQuestionInputSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Invalid question." };

  const project = await prisma.researchProject.findFirst({
    where: { id: parsed.data.projectId, userId: user.id },
  });
  if (!project) return { ok: false, error: "Project not found." };

  const max = await prisma.researchQuestion.aggregate({
    where: { projectId: project.id },
    _max: { sortOrder: true },
  });

  const question = await prisma.researchQuestion.create({
    data: {
      userId: user.id,
      projectId: project.id,
      question: parsed.data.question,
      sortOrder: (max._max.sortOrder ?? -1) + 1,
    },
  });

  revalidateResearch(project.id);
  return { ok: true, data: { id: question.id } };
}

export async function deleteResearchQuestion(id: string): Promise<ActionResult> {
  const user = await requireUser();
  const existing = await prisma.researchQuestion.findFirst({
    where: { id, userId: user.id },
  });
  if (!existing) return { ok: false, error: "Question not found." };

  await prisma.researchQuestion.delete({ where: { id } });
  revalidateResearch(existing.projectId);
  return { ok: true, data: undefined };
}

export async function upsertResearchNote(
  input: unknown,
  noteId?: string,
): Promise<ActionResult<{ id: string }>> {
  const user = await requireUser();
  const parsed = researchNoteInputSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Invalid research note." };

  const project = await prisma.researchProject.findFirst({
    where: { id: parsed.data.projectId, userId: user.id },
  });
  if (!project) return { ok: false, error: "Project not found." };

  const content =
    parsed.data.content == null
      ? Prisma.JsonNull
      : (parsed.data.content as Prisma.InputJsonValue);

  if (noteId) {
    const existing = await prisma.researchNote.findFirst({
      where: { id: noteId, userId: user.id },
    });
    if (!existing) return { ok: false, error: "Note not found." };

    await prisma.researchNote.update({
      where: { id: noteId },
      data: {
        title: parsed.data.title,
        content,
        tags: parseTags(parsed.data.tags),
      },
    });
    revalidateResearch(project.id);
    return { ok: true, data: { id: noteId } };
  }

  const note = await prisma.researchNote.create({
    data: {
      userId: user.id,
      projectId: project.id,
      title: parsed.data.title,
      content,
      tags: parseTags(parsed.data.tags),
    },
  });

  revalidateResearch(project.id);
  return { ok: true, data: { id: note.id } };
}

export async function deleteResearchNote(id: string): Promise<ActionResult> {
  const user = await requireUser();
  const existing = await prisma.researchNote.findFirst({
    where: { id, userId: user.id },
  });
  if (!existing) return { ok: false, error: "Note not found." };
  await prisma.researchNote.delete({ where: { id } });
  revalidateResearch(existing.projectId);
  return { ok: true, data: undefined };
}

export async function addResearchFinding(
  input: unknown,
): Promise<ActionResult<{ id: string }>> {
  const user = await requireUser();
  const parsed = researchFindingInputSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Invalid finding." };

  const project = await prisma.researchProject.findFirst({
    where: { id: parsed.data.projectId, userId: user.id },
  });
  if (!project) return { ok: false, error: "Project not found." };

  const finding = await prisma.researchFinding.create({
    data: {
      userId: user.id,
      projectId: project.id,
      content: parsed.data.content,
      category: emptyToNull(parsed.data.category),
      verificationStatus: parsed.data.verificationStatus,
    },
  });

  revalidateResearch(project.id);
  return { ok: true, data: { id: finding.id } };
}

export async function deleteResearchFinding(id: string): Promise<ActionResult> {
  const user = await requireUser();
  const existing = await prisma.researchFinding.findFirst({
    where: { id, userId: user.id },
  });
  if (!existing) return { ok: false, error: "Finding not found." };
  await prisma.researchFinding.delete({ where: { id } });
  revalidateResearch(existing.projectId);
  return { ok: true, data: undefined };
}

export async function createSource(
  input: unknown,
): Promise<ActionResult<{ id: string }>> {
  const user = await requireUser();
  const parsed = sourceInputSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Invalid source data." };

  if (parsed.data.researchProjectId) {
    const project = await prisma.researchProject.findFirst({
      where: { id: parsed.data.researchProjectId, userId: user.id },
    });
    if (!project) return { ok: false, error: "Project not found." };
  }

  const source = await prisma.source.create({
    data: {
      userId: user.id,
      title: parsed.data.title,
      author: emptyToNull(parsed.data.author),
      publisher: emptyToNull(parsed.data.publisher),
      publishedAt: emptyToNull(parsed.data.publishedAt),
      url: emptyToNull(parsed.data.url),
      isbn: emptyToNull(parsed.data.isbn),
      doi: emptyToNull(parsed.data.doi),
      pageNumbers: emptyToNull(parsed.data.pageNumbers),
      sourceType: parsed.data.sourceType,
      verificationStatus: parsed.data.verificationStatus,
      researchProjectId: parsed.data.researchProjectId || null,
      notes: emptyToNull(parsed.data.notes),
    },
  });

  revalidateResearch(parsed.data.researchProjectId || undefined);
  revalidatePath("/library");
  return { ok: true, data: { id: source.id } };
}

export async function updateSource(
  id: string,
  input: unknown,
): Promise<ActionResult> {
  const user = await requireUser();
  const parsed = sourceInputSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Invalid source data." };

  const existing = await prisma.source.findFirst({
    where: { id, userId: user.id },
  });
  if (!existing) return { ok: false, error: "Source not found." };

  await prisma.source.update({
    where: { id },
    data: {
      title: parsed.data.title,
      author: emptyToNull(parsed.data.author),
      publisher: emptyToNull(parsed.data.publisher),
      publishedAt: emptyToNull(parsed.data.publishedAt),
      url: emptyToNull(parsed.data.url),
      isbn: emptyToNull(parsed.data.isbn),
      doi: emptyToNull(parsed.data.doi),
      pageNumbers: emptyToNull(parsed.data.pageNumbers),
      sourceType: parsed.data.sourceType,
      verificationStatus: parsed.data.verificationStatus,
      researchProjectId: parsed.data.researchProjectId || null,
      notes: emptyToNull(parsed.data.notes),
    },
  });

  revalidateResearch(existing.researchProjectId || undefined);
  return { ok: true, data: undefined };
}

export async function deleteSource(id: string): Promise<ActionResult> {
  const user = await requireUser();
  const existing = await prisma.source.findFirst({
    where: { id, userId: user.id },
  });
  if (!existing) return { ok: false, error: "Source not found." };
  await prisma.source.delete({ where: { id } });
  revalidateResearch(existing.researchProjectId || undefined);
  return { ok: true, data: undefined };
}
