import { prisma } from "@/lib/db";

export async function listResearchProjects(userId: string) {
  return prisma.researchProject.findMany({
    where: { userId },
    orderBy: [{ status: "asc" }, { updatedAt: "desc" }],
    include: {
      _count: {
        select: {
          questions: true,
          notes: true,
          findings: true,
          sources: true,
        },
      },
    },
  });
}

export async function getResearchProject(userId: string, id: string) {
  return prisma.researchProject.findFirst({
    where: { id, userId },
    include: {
      questions: { orderBy: { sortOrder: "asc" } },
      notes: { orderBy: { updatedAt: "desc" } },
      findings: { orderBy: { createdAt: "desc" } },
      sources: { orderBy: { createdAt: "desc" } },
    },
  });
}

export async function getActiveResearchProject(userId: string) {
  return prisma.researchProject.findFirst({
    where: {
      userId,
      status: { in: ["RESEARCHING", "ANALYSIS", "DRAFTING", "PLANNED"] },
    },
    orderBy: { updatedAt: "desc" },
  });
}

export async function listAttachmentsForEntity(
  userId: string,
  entityType: "RESEARCH_PROJECT" | "KNOWLEDGE_NOTE" | "SOURCE" | "RESEARCH_NOTE",
  entityId: string,
) {
  return prisma.attachment.findMany({
    where: { userId, entityType, entityId },
    orderBy: { createdAt: "desc" },
  });
}
