"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import {
  deleteLocalUpload,
  saveLocalUpload,
} from "@/lib/storage/local";

export type ActionResult<T = undefined> =
  | { ok: true; data: T }
  | { ok: false; error: string };

async function assertEntityOwned(
  userId: string,
  entityType: string,
  entityId: string,
) {
  switch (entityType) {
    case "RESEARCH_PROJECT":
      return !! (await prisma.researchProject.findFirst({ where: { id: entityId, userId } }));
    case "RESEARCH_NOTE":
      return !! (await prisma.researchNote.findFirst({ where: { id: entityId, userId } }));
    case "KNOWLEDGE_NOTE":
      return !! (await prisma.knowledgeNote.findFirst({ where: { id: entityId, userId } }));
    case "SOURCE":
      return !! (await prisma.source.findFirst({ where: { id: entityId, userId } }));
    case "LESSON":
      return !! (await prisma.lesson.findFirst({ where: { id: entityId, userId } }));
    case "TIMELINE_EVENT":
      return !! (await prisma.timelineEvent.findFirst({ where: { id: entityId, userId } }));
    case "PROPHET_PROFILE":
      return !! (await prisma.prophetProfile.findFirst({ where: { id: entityId, userId } }));
    default:
      return false;
  }
}

export async function uploadAttachment(formData: FormData): Promise<
  ActionResult<{ id: string }>
> {
  const user = await requireUser();
  const entityType = String(formData.get("entityType") ?? "");
  const entityId = String(formData.get("entityId") ?? "");
  const file = formData.get("file");

  if (!(file instanceof File)) {
    return { ok: false, error: "No file provided." };
  }
  if (!entityType || !entityId) {
    return { ok: false, error: "Missing attachment target." };
  }

  const owned = await assertEntityOwned(user.id, entityType, entityId);
  if (!owned) return { ok: false, error: "Target not found." };

  try {
    const bytes = Buffer.from(await file.arrayBuffer());
    const saved = await saveLocalUpload({
      userId: user.id,
      fileName: file.name,
      mimeType: file.type || "application/octet-stream",
      bytes,
    });

    const attachment = await prisma.attachment.create({
      data: {
        userId: user.id,
        entityType: entityType as never,
        entityId,
        fileName: file.name,
        mimeType: file.type || "application/octet-stream",
        sizeBytes: saved.sizeBytes,
        storagePath: saved.storagePath,
      },
    });

    revalidatePath("/research");
    revalidatePath("/library");
    revalidatePath(`/library/${entityId}`);
    revalidatePath(`/research/${entityId}`);

    return { ok: true, data: { id: attachment.id } };
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : "Upload failed.",
    };
  }
}

export async function deleteAttachment(id: string): Promise<ActionResult> {
  const user = await requireUser();
  const existing = await prisma.attachment.findFirst({
    where: { id, userId: user.id },
  });
  if (!existing) return { ok: false, error: "Attachment not found." };

  await deleteLocalUpload(existing.storagePath);
  await prisma.attachment.delete({ where: { id } });

  revalidatePath("/research");
  revalidatePath("/library");
  return { ok: true, data: undefined };
}
