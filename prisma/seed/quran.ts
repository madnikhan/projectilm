import type { SeedCtx } from "./helpers";
import {
  singleModuleCourse,
  topicLessons,
  upsertCourseTree,
  type CourseSpec,
  type ModuleSpec,
} from "./helpers";

const NAMED_SURAHS = [
  "Al-Fatihah",
  "Al-Baqarah",
  "Aal-Imran",
  "An-Nisa",
  "Al-Maidah",
  "Al-An'am",
  "Al-A'raf",
  "Al-Anfal",
  "At-Tawbah",
  "Yunus",
  "Hud",
  "Yusuf",
  "Al-Kahf",
  "Maryam",
  "Ta-Ha",
  "Al-Anbiya",
  "Al-Muminun",
  "Ar-Rahman",
  "Al-Mulk",
  "Al-Ikhlas",
  "Al-Falaq",
  "An-Nas",
] as const;

function surahCourse(name: string): CourseSpec {
  const modules: ModuleSpec[] = [
    {
      name: "Introduction",
      description: `Orientation to Surah ${name}. Do not invent revelation details.`,
      lessons: topicLessons([
        `Overview of Surah ${name}`,
        "Name and placement in the mushaf",
        "Study goals for this Surah course",
      ], { difficulty: "BEGINNER", estimatedMinutes: 25 }),
    },
    {
      name: "Context",
      description: "Historical and textual context from recognised sources only.",
      lessons: topicLessons([
        "Makki / Madani classification (verify from reliable references)",
        "Occasion and setting notes (only where established)",
        "Relationship to surrounding Surahs",
      ], { difficulty: "INTERMEDIATE" }),
    },
    {
      name: "Main themes",
      lessons: topicLessons([
        "Primary themes overview",
        "Ethical and theological emphases",
        "Recurring motifs and vocabulary clusters",
      ], { difficulty: "INTERMEDIATE" }),
    },
    {
      name: "Selected Ayah studies",
      description: "Learner-selected ayahs with verified citations only.",
      lessons: topicLessons([
        "Selecting ayahs for close reading",
        "Word-level study method",
        "Recording uncertainties and scholarly differences",
      ], {
        difficulty: "INTERMEDIATE",
        prefix: "Cite ayah numbers accurately from a mushaf or Quran.com; do not invent references.",
      }),
    },
    {
      name: "Vocabulary and Tafsir pointers",
      lessons: topicLessons([
        "Key vocabulary list (build from primary text)",
        "Consulting recognised Tafsir works",
        "Reflections and open questions",
      ], { difficulty: "INTERMEDIATE" }),
    },
  ];

  return {
    name: `Surah Studies: ${name}`,
    slug: `surah-${name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}`,
    description: `Structured study shell for Surah ${name}: introduction, context, themes, selected ayah work, vocabulary, and Tafsir pointers. Content requires verified sources.`,
    difficulty: "INTERMEDIATE",
    programmeTags: ["2027-Q2", "2027-Q3"],
    prerequisiteSlugs: ["introduction-to-the-quran"],
    modules,
  };
}

export async function seedQuran(ctx: SeedCtx, subjectId: string) {
  const foundation: CourseSpec[] = [
    singleModuleCourse(
      "Introduction to the Quran",
      "Revelation, structure, themes, and preservation—without inventing historical details.",
      [
        "Revelation",
        "Structure of the Quran",
        "Surahs and Ayahs",
        "Makki and Madani Surahs",
        "Themes of the Quran",
        "Compilation and preservation",
      ],
      { difficulty: "BEGINNER", programmeTags: ["2027-Q1"] },
    ),
    singleModuleCourse(
      "Quran Recitation",
      "Pronunciation and fluency practice.",
      [
        "Correct pronunciation",
        "Letter articulation",
        "Reading fluency",
        "Recitation practice",
      ],
      {
        difficulty: "BEGINNER",
        programmeTags: ["2027-Q1"],
        prerequisiteSlugs: ["introduction-to-the-quran"],
      },
    ),
    singleModuleCourse(
      "Tajweed",
      "Core Tajweed rules with practical application.",
      [
        "Rules of Noon Sakinah and Tanween",
        "Meem Sakinah",
        "Madd",
        "Qalqalah",
        "Ghunnah",
        "Waqf and Ibtida",
        "Practical application",
      ],
      {
        difficulty: "INTERMEDIATE",
        programmeTags: ["2027-Q1", "2027-Q2"],
        prerequisiteSlugs: ["quran-recitation"],
      },
    ),
    singleModuleCourse(
      "Quran Memorisation",
      "Techniques, short Surahs, revision, and long-term planning.",
      [
        "Memorisation techniques",
        "Short Surahs",
        "Revision methods",
        "Retention",
        "Long-term memorisation planning",
      ],
      { difficulty: "BEGINNER", programmeTags: ["2027-Q1", "2027-Q2"] },
    ),
    singleModuleCourse(
      "Quran Translation",
      "Responsible use of translations and comparison of recognised translations.",
      [
        "Understanding translation",
        "Arabic vocabulary in translation study",
        "Sentence structures",
        "Context",
        "Comparing recognised translations",
      ],
      {
        difficulty: "INTERMEDIATE",
        programmeTags: ["2027-Q2"],
        prerequisiteSlugs: ["introduction-to-the-quran"],
      },
    ),
    singleModuleCourse(
      "Introduction to Tafsir",
      "What Tafsir is, its sources, and classical approaches—mark scholarly differences clearly.",
      [
        "What is Tafsir?",
        "Sources of Tafsir",
        "Tafsir bil-Ma'thur",
        "Tafsir bil-Ra'y and its principles",
        "Classical Tafsir",
        "Understanding scholarly differences",
      ],
      {
        difficulty: "INTERMEDIATE",
        programmeTags: ["2027-Q2", "2027-Q3"],
        prerequisiteSlugs: ["quran-translation"],
      },
    ),
  ];

  let order = 0;
  for (const course of foundation) {
    await upsertCourseTree(ctx, subjectId, course, order);
    order += 1;
  }

  for (const surah of NAMED_SURAHS) {
    await upsertCourseTree(ctx, subjectId, surahCourse(surah), order);
    order += 1;
  }

  await upsertCourseTree(
    ctx,
    subjectId,
    {
      name: "Remaining Surahs (expandable)",
      slug: "remaining-surahs-expandable",
      description:
        "Catalogue placeholder for Surahs not yet given dedicated courses. Expand later without inventing content. Use Introduction to the Quran and Tafsir skills while studying any Surah.",
      difficulty: "INTERMEDIATE",
      programmeTags: ["2027-Q4"],
      prerequisiteSlugs: ["introduction-to-the-quran", "introduction-to-tafsir"],
      modules: [
        {
          name: "Catalogue and study method",
          lessons: topicLessons(
            [
              "How to open a new Surah study track",
              "Minimum lesson template for future Surah courses",
              "Tracking Surahs not yet expanded",
              "Honesty checklist before publishing notes",
            ],
            { difficulty: "INTERMEDIATE" },
          ),
        },
      ],
    },
    order,
  );
}
