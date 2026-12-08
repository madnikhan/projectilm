"use server";

import { Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { applySrsRating } from "@/lib/services/srs";
import {
  flashcardInputSchema,
  quizAttemptInputSchema,
  quizInputSchema,
  reviewRatingSchema,
} from "@/lib/validations/revision";
import { parseTags } from "@/lib/library/sync-links";

export type ActionResult<T = undefined> =
  | { ok: true; data: T }
  | { ok: false; error: string };

function emptyToNull(value?: string | null) {
  if (!value) return null;
  return value;
}

function revalidateRevision(paths: string[] = []) {
  revalidatePath("/revision");
  revalidatePath("/");
  for (const path of paths) revalidatePath(path);
}

export async function createFlashcard(
  input: unknown,
): Promise<ActionResult<{ id: string }>> {
  const user = await requireUser();
  const parsed = flashcardInputSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Invalid flashcard." };

  const card = await prisma.flashcard.create({
    data: {
      userId: user.id,
      front: parsed.data.front,
      back: parsed.data.back,
      deck: emptyToNull(parsed.data.deck),
      tags: parseTags(parsed.data.tags),
      subjectId: emptyToNull(parsed.data.subjectId),
      lessonId: emptyToNull(parsed.data.lessonId),
      intervalDays: 1,
      easeFactor: 2.5,
      repetitions: 0,
      dueAt: new Date(),
    },
  });

  revalidateRevision();
  return { ok: true, data: { id: card.id } };
}

export async function updateFlashcard(
  id: string,
  input: unknown,
): Promise<ActionResult> {
  const user = await requireUser();
  const parsed = flashcardInputSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Invalid flashcard." };

  const existing = await prisma.flashcard.findFirst({
    where: { id, userId: user.id },
  });
  if (!existing) return { ok: false, error: "Card not found." };

  await prisma.flashcard.update({
    where: { id },
    data: {
      front: parsed.data.front,
      back: parsed.data.back,
      deck: emptyToNull(parsed.data.deck),
      tags: parseTags(parsed.data.tags),
      subjectId: emptyToNull(parsed.data.subjectId),
      lessonId: emptyToNull(parsed.data.lessonId),
    },
  });

  revalidateRevision([`/revision/cards/${id}`]);
  return { ok: true, data: undefined };
}

export async function deleteFlashcard(id: string): Promise<ActionResult> {
  const user = await requireUser();
  const existing = await prisma.flashcard.findFirst({
    where: { id, userId: user.id },
  });
  if (!existing) return { ok: false, error: "Card not found." };

  await prisma.flashcard.delete({ where: { id } });
  revalidateRevision();
  return { ok: true, data: undefined };
}

export async function reviewFlashcard(
  id: string,
  ratingInput: unknown,
): Promise<ActionResult<{ dueAt: string; intervalDays: number }>> {
  const user = await requireUser();
  const ratingParsed = reviewRatingSchema.safeParse(ratingInput);
  if (!ratingParsed.success) return { ok: false, error: "Invalid rating." };

  const card = await prisma.flashcard.findFirst({
    where: { id, userId: user.id },
  });
  if (!card) return { ok: false, error: "Card not found." };

  const next = applySrsRating(
    {
      intervalDays: card.intervalDays,
      easeFactor: card.easeFactor,
      repetitions: card.repetitions,
    },
    ratingParsed.data,
  );

  const history = await prisma.$transaction(async (tx) => {
    await tx.flashcard.update({
      where: { id },
      data: {
        intervalDays: next.intervalDays,
        easeFactor: next.easeFactor,
        repetitions: next.repetitions,
        dueAt: next.dueAt,
      },
    });
    return tx.reviewHistory.create({
      data: {
        flashcardId: id,
        rating: ratingParsed.data,
        intervalBefore: card.intervalDays,
        intervalAfter: next.intervalDays,
      },
    });
  });

  const { grantXp, refreshUserStreak } = await import("@/lib/gamification/grant");
  await grantXp({
    userId: user.id,
    reason: "REVIEW_COMPLETED",
    refType: "review",
    refId: history.id,
  });
  await refreshUserStreak(user.id);

  revalidateRevision(["/revision/review", "/analytics"]);
  return {
    ok: true,
    data: { dueAt: next.dueAt.toISOString(), intervalDays: next.intervalDays },
  };
}

export async function createQuiz(
  input: unknown,
): Promise<ActionResult<{ id: string }>> {
  const user = await requireUser();
  const parsed = quizInputSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Invalid quiz data." };

  if (parsed.data.lessonId) {
    const lesson = await prisma.lesson.findFirst({
      where: { id: parsed.data.lessonId, userId: user.id },
    });
    if (!lesson) return { ok: false, error: "Lesson not found." };
  }

  const quiz = await prisma.quiz.create({
    data: {
      userId: user.id,
      title: parsed.data.title,
      lessonId: emptyToNull(parsed.data.lessonId),
      questions: parsed.data.questions as unknown as Prisma.InputJsonValue,
    },
  });

  revalidateRevision([`/revision/quizzes/${quiz.id}`]);
  return { ok: true, data: { id: quiz.id } };
}

export async function deleteQuiz(id: string): Promise<ActionResult> {
  const user = await requireUser();
  const existing = await prisma.quiz.findFirst({
    where: { id, userId: user.id },
  });
  if (!existing) return { ok: false, error: "Quiz not found." };

  await prisma.quiz.delete({ where: { id } });
  revalidateRevision();
  return { ok: true, data: undefined };
}

export async function submitQuizAttempt(
  input: unknown,
): Promise<ActionResult<{ attemptId: string; score: number }>> {
  const user = await requireUser();
  const parsed = quizAttemptInputSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Invalid attempt." };

  const quiz = await prisma.quiz.findFirst({
    where: { id: parsed.data.quizId, userId: user.id },
  });
  if (!quiz) return { ok: false, error: "Quiz not found." };

  const questions = Array.isArray(quiz.questions)
    ? (quiz.questions as Array<{
        id: string;
        correctIndex: number;
      }>)
    : [];

  let correct = 0;
  for (const question of questions) {
    if (parsed.data.answers[question.id] === question.correctIndex) {
      correct += 1;
    }
  }
  const score = questions.length === 0 ? 0 : correct / questions.length;

  const attempt = await prisma.quizAttempt.create({
    data: {
      userId: user.id,
      quizId: quiz.id,
      score,
      answers: parsed.data.answers as Prisma.InputJsonValue,
      completedAt: new Date(),
    },
  });

  const { grantXp, QUIZ_PASS_SCORE } = await import("@/lib/gamification/grant");
  if (score >= QUIZ_PASS_SCORE) {
    await grantXp({
      userId: user.id,
      reason: "QUIZ_PASSED",
      refType: "quiz_attempt",
      refId: attempt.id,
    });
  }

  revalidateRevision([`/revision/quizzes/${quiz.id}`, "/analytics"]);
  return {
    ok: true,
    data: { attemptId: attempt.id, score },
  };
}
