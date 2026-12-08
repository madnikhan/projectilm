import { z } from "zod";

export const knowledgeNoteInputSchema = z.object({
  title: z.string().trim().min(1).max(200),
  content: z.unknown().optional().nullable(),
  folderPath: z.string().trim().max(200).optional().or(z.literal("")),
  tags: z.string().trim().max(1000).optional().or(z.literal("")),
  category: z.string().trim().max(120).optional().or(z.literal("")),
  isPinned: z.boolean().optional().default(false),
});
