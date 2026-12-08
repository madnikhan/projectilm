import { z } from "zod";

export const researchProjectInputSchema = z.object({
  title: z.string().trim().min(1).max(200),
  mainQuestion: z.string().trim().min(1).max(2000),
  objectives: z.string().trim().max(5000).optional().or(z.literal("")),
  methodology: z.string().trim().max(5000).optional().or(z.literal("")),
  status: z
    .enum(["IDEA", "PLANNED", "RESEARCHING", "ANALYSIS", "DRAFTING", "COMPLETED"])
    .default("IDEA"),
  conclusion: z.unknown().optional().nullable(),
});

export const researchQuestionInputSchema = z.object({
  projectId: z.string().cuid(),
  question: z.string().trim().min(1).max(2000),
});

export const researchNoteInputSchema = z.object({
  projectId: z.string().cuid(),
  title: z.string().trim().min(1).max(200),
  content: z.unknown().optional().nullable(),
  tags: z.string().trim().max(1000).optional().or(z.literal("")),
});

export const researchFindingInputSchema = z.object({
  projectId: z.string().cuid(),
  content: z.string().trim().min(1).max(5000),
  category: z.string().trim().max(120).optional().or(z.literal("")),
  verificationStatus: z
    .enum(["UNVERIFIED", "VERIFIED", "DISPUTED", "REJECTED"])
    .default("UNVERIFIED"),
});

export const sourceInputSchema = z.object({
  title: z.string().trim().min(1).max(300),
  author: z.string().trim().max(200).optional().or(z.literal("")),
  publisher: z.string().trim().max(200).optional().or(z.literal("")),
  publishedAt: z.string().trim().max(100).optional().or(z.literal("")),
  url: z.string().trim().max(1000).optional().or(z.literal("")),
  isbn: z.string().trim().max(40).optional().or(z.literal("")),
  doi: z.string().trim().max(120).optional().or(z.literal("")),
  pageNumbers: z.string().trim().max(80).optional().or(z.literal("")),
  sourceType: z.enum([
    "PRIMARY_SOURCE",
    "ACADEMIC_PUBLICATION",
    "SCHOLARLY_INTERPRETATION",
    "HISTORICAL_EVIDENCE",
    "SECONDARY_SOURCE",
    "UNVERIFIED_CLAIM",
  ]),
  verificationStatus: z
    .enum(["UNVERIFIED", "VERIFIED", "DISPUTED", "REJECTED"])
    .default("UNVERIFIED"),
  researchProjectId: z.string().cuid().optional().nullable(),
  notes: z.string().trim().max(5000).optional().or(z.literal("")),
});
