import { slugify } from "../../lib/slug";
import type { SeedCtx } from "./helpers";

const NOTES = [
  {
    title: "2027 Q1 — Foundations",
    tags: ["2027", "Q1", "roadmap"],
    body: [
      "Recommended focus (flexible, not a deadline):",
      "• Arabic foundations (alphabet, reading/writing, vocabulary).",
      "• Quran foundations (intro, recitation, Tajweed basics).",
      "• Introduction to Hadith.",
      "• Early prophets modules (Adam–Ibrahim as a starting band).",
      "• Early humanity and ancient Mesopotamia.",
      "Mark uncertainties; do not invent citations.",
    ],
  },
  {
    title: "2027 Q2 — Language & Near East",
    tags: ["2027", "Q2", "roadmap"],
    body: [
      "Recommended focus:",
      "• Arabic grammar (Nahw) and morphology (Sarf).",
      "• Quranic Arabic and translation/Tafsir intro.",
      "• Major prophets continued.",
      "• Ancient Egypt and Ancient Near East.",
      "• Introduction to comparative religion methods.",
    ],
  },
  {
    title: "2027 Q3 — Seerah & Civilisations",
    tags: ["2027", "Q3", "roadmap"],
    body: [
      "Recommended focus:",
      "• Seerah and Prophetic-period history.",
      "• Hadith sciences.",
      "• Rashidun and broader Islamic history.",
      "• World history: Greece, Rome, late antiquity, medieval world.",
    ],
  },
  {
    title: "2027 Q4 — Comparison, Science & Research",
    tags: ["2027", "Q4", "roadmap"],
    body: [
      "Recommended focus:",
      "• Comparative religion deeper courses.",
      "• Cosmology, archaeology, anthropology, genetics.",
      "• Philosophy / science and religion.",
      "• Independent Research Laboratory projects (do not invent conclusions).",
    ],
  },
] as const;

function docFromLines(lines: string[]) {
  return {
    type: "doc",
    content: lines.map((text) => ({
      type: "paragraph",
      content: [{ type: "text", text }],
    })),
  };
}

export async function seedRoadmap2027(ctx: SeedCtx) {
  for (const note of NOTES) {
    const slug = slugify(note.title);
    await ctx.prisma.knowledgeNote.upsert({
      where: { userId_slug: { userId: ctx.userId, slug } },
      create: {
        userId: ctx.userId,
        title: note.title,
        slug,
        folderPath: "Programme/2027",
        category: "roadmap",
        tags: [...note.tags],
        content: docFromLines([...note.body]),
        isPinned: true,
      },
      update: {
        title: note.title,
        folderPath: "Programme/2027",
        category: "roadmap",
        tags: [...note.tags],
        content: docFromLines([...note.body]),
        isPinned: true,
      },
    });
  }
}
