import { slugify } from "../../lib/slug";
import type { SeedCtx } from "./helpers";
import { topicLessons, upsertCourseTree } from "./helpers";

const PROPHETS = [
  "Adam",
  "Idris",
  "Nuh",
  "Hud",
  "Salih",
  "Ibrahim",
  "Lut",
  "Ismail",
  "Ishaq",
  "Yaqub",
  "Yusuf",
  "Ayyub",
  "Shuayb",
  "Musa",
  "Harun",
  "Dhul-Kifl",
  "Dawud",
  "Sulayman",
  "Ilyas",
  "Alyasa",
  "Yunus",
  "Zakariya",
  "Yahya",
  "Isa",
  "Muhammad",
] as const;

function displayName(name: (typeof PROPHETS)[number]) {
  return name === "Muhammad" ? "Muhammad ﷺ" : `${name} (AS)`;
}

function prophetModule(name: (typeof PROPHETS)[number]) {
  const label = displayName(name);
  return {
    name: label,
    description: `Module for ${label}. Fill Quranic, Hadith, and Tafsir references yourself. Do not invent dates or genealogies.`,
    lessons: topicLessons(
      [
        "Introduction",
        "Quranic references (learner-verified)",
        "Relevant Hadith references (verify authenticity)",
        "Classical Tafsir pointers",
        "Main narrative outline",
        "Important events (mark uncertainties)",
        "Lessons",
        "Historical context (established vs uncertain)",
        "Relevant locations",
        "Related people",
        "Research questions",
        "Revision questions",
      ],
      {
        difficulty: "INTERMEDIATE",
        prefix: `Study ${label} only from Quran, verified Hadith, and recognised Tafsir. Label uncertain chronology explicitly.`,
      },
    ),
  };
}

export async function seedProphets(ctx: SeedCtx, subjectId: string) {
  await upsertCourseTree(
    ctx,
    subjectId,
    {
      name: "The Prophets and Messengers in the Quran",
      slug: "prophets-and-messengers-in-the-quran",
      description:
        "Module-per-prophet study of the 25 prophets named in the Quran. Profiles remain available for reference notes. No invented biographies or dates.",
      difficulty: "INTERMEDIATE",
      programmeTags: ["2027-Q1", "2027-Q2"],
      modules: PROPHETS.map((name) => prophetModule(name)),
    },
    0,
  );

  for (const [index, name] of PROPHETS.entries()) {
    const label = displayName(name);
    const pSlug = slugify(name);
    await ctx.prisma.prophetProfile.upsert({
      where: { userId_slug: { userId: ctx.userId, slug: pSlug } },
      create: {
        userId: ctx.userId,
        subjectId,
        name: label,
        slug: pSlug,
        sortOrder: index,
        notes:
          "Profile shell for learner-filled references. Add Quranic, Hadith, and Tafsir citations yourself. Do not invent historical dates or unsupported genealogies. Mark uncertain material explicitly.",
        researchQuestions:
          "What Quranic passages name or discuss this prophet?\nWhich reports require authenticity checks before use?\nWhat remains historically uncertain?",
      },
      update: {
        name: label,
        subjectId,
        sortOrder: index,
        // Preserve learner-edited narrative/references; only refresh structural fields.
      },
    });
  }
}
