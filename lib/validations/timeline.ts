import { z } from "zod";

export const timelineCategories = [
  "PROPHETS",
  "ISLAMIC_HISTORY",
  "WORLD_HISTORY",
  "ANCIENT_CIVILISATIONS",
  "RELIGIOUS_HISTORY",
  "SCIENTIFIC_DISCOVERIES",
] as const;

export const datePrecisions = [
  "EXACT",
  "APPROXIMATE",
  "DISPUTED",
  "UNKNOWN",
] as const;

export const timelineEventInputSchema = z
  .object({
    title: z.string().trim().min(1).max(200),
    description: z.string().trim().max(5000).optional().or(z.literal("")),
    startDate: z.string().trim().max(40).optional().or(z.literal("")),
    endDate: z.string().trim().max(40).optional().or(z.literal("")),
    datePrecision: z.enum(datePrecisions).default("UNKNOWN"),
    dateConfidence: z.coerce.number().int().min(0).max(100).optional().nullable(),
    dateNote: z.string().trim().max(500).optional().or(z.literal("")),
    category: z.enum(timelineCategories),
    periodLabel: z.string().trim().max(120).optional().or(z.literal("")),
    location: z.string().trim().max(200).optional().or(z.literal("")),
    relatedPeople: z.string().trim().max(1000).optional().or(z.literal("")),
    relatedCivilisations: z.string().trim().max(1000).optional().or(z.literal("")),
    researchProjectId: z.string().cuid().optional().nullable().or(z.literal("")),
  })
  .superRefine((data, ctx) => {
    if (data.datePrecision === "UNKNOWN") return;
    if (!data.startDate) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Start date required unless precision is UNKNOWN.",
        path: ["startDate"],
      });
    }
  });
