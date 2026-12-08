import { z } from "zod";

const difficultySchema = z.enum(["BEGINNER", "INTERMEDIATE", "ADVANCED"]).optional().nullable();

const stringListSchema = z
  .union([z.array(z.string().trim().min(1).max(80)), z.string()])
  .optional()
  .transform((value) => {
    if (value == null) return [] as string[];
    if (Array.isArray(value)) return value.map((v) => v.trim()).filter(Boolean);
    return value
      .split(",")
      .map((part) => part.trim())
      .filter(Boolean);
  });

export const subjectInputSchema = z.object({
  name: z.string().trim().min(1).max(120),
  description: z.string().trim().max(2000).optional().or(z.literal("")),
  departmentCode: z.string().trim().max(8).optional().or(z.literal("")),
  icon: z.string().trim().max(40).optional().or(z.literal("")),
});

export const courseInputSchema = z.object({
  subjectId: z.string().cuid(),
  name: z.string().trim().min(1).max(120),
  description: z.string().trim().max(2000).optional().or(z.literal("")),
  estimatedMinutes: z.coerce.number().int().min(0).max(100000).optional().nullable(),
  difficulty: difficultySchema,
  programmeTags: stringListSchema,
  prerequisiteSlugs: stringListSchema,
});

export const moduleInputSchema = z.object({
  courseId: z.string().cuid(),
  name: z.string().trim().min(1).max(120),
  description: z.string().trim().max(2000).optional().or(z.literal("")),
});

export const lessonInputSchema = z.object({
  moduleId: z.string().cuid(),
  name: z.string().trim().min(1).max(120),
  objectives: z.string().trim().max(5000).optional().or(z.literal("")),
  estimatedMinutes: z.coerce.number().int().min(0).max(100000).optional().nullable(),
  difficulty: difficultySchema,
  content: z.unknown().optional().nullable(),
});

export const lessonActivityInputSchema = z.object({
  lessonId: z.string().cuid(),
  title: z.string().trim().min(1).max(120),
  type: z.enum(["READING", "EXERCISE", "QUIZ_LINK", "VOCABULARY", "CUSTOM"]).default("CUSTOM"),
  estimatedMinutes: z.coerce.number().int().min(0).max(100000).optional().nullable(),
  isRequired: z.boolean().default(true),
});

export const prophetProfileInputSchema = z.object({
  name: z.string().trim().min(1).max(120),
  quranicReferences: z.string().trim().max(10000).optional().or(z.literal("")),
  hadithReferences: z.string().trim().max(10000).optional().or(z.literal("")),
  tafsirReferences: z.string().trim().max(10000).optional().or(z.literal("")),
  historicalContext: z.string().trim().max(10000).optional().or(z.literal("")),
  researchQuestions: z.string().trim().max(10000).optional().or(z.literal("")),
  notes: z.string().trim().max(10000).optional().or(z.literal("")),
  relatedLocations: z.string().trim().max(2000).optional().or(z.literal("")),
  relatedCivilisations: z.string().trim().max(2000).optional().or(z.literal("")),
});

export const reorderSchema = z.object({
  ids: z.array(z.string().cuid()).min(1),
});
