import { prisma } from "@/lib/db";

export async function listFlashcards(userId: string, deck?: string) {
  return prisma.flashcard.findMany({
    where: {
      userId,
      ...(deck ? { deck } : {}),
    },
    orderBy: [{ dueAt: "asc" }, { updatedAt: "desc" }],
  });
}

export async function listDecks(userId: string) {
  const rows = await prisma.flashcard.findMany({
    where: { userId },
    select: { deck: true },
    distinct: ["deck"],
    orderBy: { deck: "asc" },
  });
  return rows
    .map((row) => row.deck)
    .filter((deck): deck is string => Boolean(deck));
}

export async function getDueFlashcards(userId: string, now = new Date(), take = 40) {
  return prisma.flashcard.findMany({
    where: {
      userId,
      dueAt: { lte: now },
    },
    orderBy: { dueAt: "asc" },
    take,
  });
}

export async function countDueFlashcards(userId: string, now = new Date()) {
  return prisma.flashcard.count({
    where: {
      userId,
      dueAt: { lte: now },
    },
  });
}

export async function getFlashcard(userId: string, id: string) {
  return prisma.flashcard.findFirst({
    where: { id, userId },
  });
}

export async function listQuizzes(userId: string) {
  return prisma.quiz.findMany({
    where: { userId },
    orderBy: { updatedAt: "desc" },
    include: {
      _count: { select: { attempts: true } },
    },
  });
}

export async function getQuiz(userId: string, id: string) {
  return prisma.quiz.findFirst({
    where: { id, userId },
    include: {
      attempts: {
        orderBy: { startedAt: "desc" },
        take: 10,
      },
    },
  });
}
