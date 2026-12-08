import { z } from "zod";

export const flashcardInputSchema = z.object({
  front: z.string().trim().min(1).max(2000),
  back: z.string().trim().min(1).max(5000),
  deck: z.string().trim().max(120).optional().or(z.literal("")),
  tags: z.string().trim().max(1000).optional().or(z.literal("")),
  subjectId: z.string().cuid().optional().nullable().or(z.literal("")),
  lessonId: z.string().cuid().optional().nullable().or(z.literal("")),
});

export const reviewRatingSchema = z.enum(["AGAIN", "HARD", "GOOD", "EASY"]);

export const quizQuestionSchema = z.object({
  id: z.string().min(1).max(40),
  prompt: z.string().trim().min(1).max(1000),
  choices: z.array(z.string().trim().min(1).max(500)).min(2).max(6),
  correctIndex: z.number().int().min(0).max(5),
});

export const quizInputSchema = z.object({
  title: z.string().trim().min(1).max(200),
  lessonId: z.string().cuid().optional().nullable().or(z.literal("")),
  questions: z.array(quizQuestionSchema).min(1).max(50),
});

export const quizAttemptInputSchema = z.object({
  quizId: z.string().cuid(),
  answers: z.record(z.string(), z.number().int().min(0).max(5)),
});
