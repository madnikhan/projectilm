import type { SeedCtx } from "./helpers";
import { upsertSubject } from "./helpers";

export const DEPARTMENTS = [
  {
    code: "A",
    name: "Arabic Academy",
    description:
      "Alphabet, pronunciation, grammar (Nahw), morphology (Sarf), Quranic and classical Arabic.",
    icon: "Languages",
  },
  {
    code: "B",
    name: "Quran Academy",
    description:
      "Recitation, Tajweed, memorisation, translation, Tafsir, and Surah studies.",
    icon: "BookOpen",
  },
  {
    code: "C",
    name: "Hadith Academy",
    description:
      "Hadith sciences, authentication methods, major collections, and careful study practice.",
    icon: "ScrollText",
  },
  {
    code: "D",
    name: "Prophets & Messengers",
    description:
      "Quranic study of the 25 named prophets. No invented dates or unsupported biographies.",
    icon: "Users",
  },
  {
    code: "E",
    name: "Islamic History",
    description: "Pre-Islamic Arabia through modern Islamic history.",
    icon: "Landmark",
  },
  {
    code: "F",
    name: "World History",
    description: "Early humanity, ancient civilisations, medieval and modern world history.",
    icon: "Globe2",
  },
  {
    code: "G",
    name: "Comparative Religion",
    description:
      "Religious studies methods, Judaism, Christianity, Islam, and comparative analysis—claims vs academic framing kept distinct.",
    icon: "Scale",
  },
  {
    code: "H",
    name: "Science & Philosophy",
    description:
      "Scientific thinking, cosmology, archaeology, anthropology, genetics, and philosophy of religion.",
    icon: "Atom",
  },
] as const;

export async function seedDepartments(ctx: SeedCtx) {
  const subjects = [];
  for (const [index, dept] of DEPARTMENTS.entries()) {
    const subject = await upsertSubject(ctx, {
      name: dept.name,
      departmentCode: dept.code,
      description: dept.description,
      icon: dept.icon,
      sortOrder: index,
    });
    subjects.push(subject);
  }
  return Object.fromEntries(subjects.map((s) => [s.departmentCode ?? s.slug, s])) as Record<
    string,
    (typeof subjects)[number]
  >;
}
