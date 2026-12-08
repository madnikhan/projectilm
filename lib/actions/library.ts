"use server";

import { Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { parseTags, syncNoteConnections } from "@/lib/library/sync-links";
import { uniqueSlug } from "@/lib/slug";
import { knowledgeNoteInputSchema } from "@/lib/validations/library";

export type ActionResult<T = undefined> =
  | { ok: true; data: T }
  | { ok: false; error: string };

function emptyToNull(value?: string | null) {
  if (!value) return null;
  return value;
}

function revalidateLibrary(noteId?: string) {
  revalidatePath("/library");
  revalidatePath("/");
  if (noteId) revalidatePath(`/library/${noteId}`);
}

export async function createKnowledgeNote(
  input: unknown,
): Promise<ActionResult<{ id: string }>> {
  const user = await requireUser();
  const parsed = knowledgeNoteInputSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Invalid note data." };

  const slug = await uniqueSlug(parsed.data.title, async (candidate) => {
    const existing = await prisma.knowledgeNote.findUnique({
      where: { userId_slug: { userId: user.id, slug: candidate } },
    });
    return !!existing;
  });

  const content =
    parsed.data.content == null
      ? Prisma.JsonNull
      : (parsed.data.content as Prisma.InputJsonValue);

  const note = await prisma.knowledgeNote.create({
    data: {
      userId: user.id,
      title: parsed.data.title,
      slug,
      content,
      folderPath: emptyToNull(parsed.data.folderPath),
      tags: parseTags(parsed.data.tags),
      category: emptyToNull(parsed.data.category),
      isPinned: parsed.data.isPinned ?? false,
    },
  });

  await syncNoteConnections({
    userId: user.id,
    noteId: note.id,
    title: note.title,
    content: parsed.data.content,
  });

  revalidateLibrary(note.id);
  return { ok: true, data: { id: note.id } };
}

export async function updateKnowledgeNote(
  id: string,
  input: unknown,
): Promise<ActionResult> {
  const user = await requireUser();
  const parsed = knowledgeNoteInputSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Invalid note data." };

  const existing = await prisma.knowledgeNote.findFirst({
    where: { id, userId: user.id },
  });
  if (!existing) return { ok: false, error: "Note not found." };

  const content =
    parsed.data.content === undefined
      ? undefined
      : parsed.data.content === null
        ? Prisma.JsonNull
        : (parsed.data.content as Prisma.InputJsonValue);

  await prisma.knowledgeNote.update({
    where: { id },
    data: {
      title: parsed.data.title,
      content,
      folderPath: emptyToNull(parsed.data.folderPath),
      tags: parseTags(parsed.data.tags),
      category: emptyToNull(parsed.data.category),
      isPinned: parsed.data.isPinned ?? existing.isPinned,
    },
  });

  await syncNoteConnections({
    userId: user.id,
    noteId: id,
    title: parsed.data.title,
    content: parsed.data.content ?? existing.content,
  });

  revalidateLibrary(id);
  return { ok: true, data: undefined };
}

export async function deleteKnowledgeNote(id: string): Promise<ActionResult> {
  const user = await requireUser();
  const existing = await prisma.knowledgeNote.findFirst({
    where: { id, userId: user.id },
  });
  if (!existing) return { ok: false, error: "Note not found." };

  await prisma.knowledgeNote.delete({ where: { id } });
  revalidateLibrary();
  return { ok: true, data: undefined };
}
