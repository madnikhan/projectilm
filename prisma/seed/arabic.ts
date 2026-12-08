import type { SeedCtx } from "./helpers";
import { singleModuleCourse, upsertCourseTree, type CourseSpec } from "./helpers";

export async function seedArabic(ctx: SeedCtx, subjectId: string) {
  const courses: CourseSpec[] = [
    singleModuleCourse(
      "Introduction to Arabic",
      "Foundations of the Arabic script, sounds, and orthographic marks.",
      [
        "Arabic alphabet",
        "Arabic letter forms",
        "Connecting letters",
        "Pronunciation",
        "Makharij al-Huruf",
        "Short vowels",
        "Long vowels",
        "Sukoon",
        "Shaddah",
        "Tanween",
      ],
      { difficulty: "BEGINNER", programmeTags: ["2027-Q1"] },
    ),
    singleModuleCourse(
      "Arabic Reading and Writing",
      "Build reading fluency and basic writing accuracy.",
      [
        "Reading simple words",
        "Reading sentences",
        "Writing Arabic",
        "Basic spelling",
        "Reading short passages",
      ],
      {
        difficulty: "BEGINNER",
        programmeTags: ["2027-Q1"],
        prerequisiteSlugs: ["introduction-to-arabic"],
      },
    ),
    singleModuleCourse(
      "Arabic Vocabulary",
      "High-frequency vocabulary for daily use and Quranic foundations.",
      [
        "Everyday vocabulary",
        "Pronouns",
        "Demonstratives",
        "Prepositions",
        "Common verbs",
        "Common nouns",
        "Quranic vocabulary foundations",
      ],
      { difficulty: "BEGINNER", programmeTags: ["2027-Q1", "2027-Q2"] },
    ),
    singleModuleCourse(
      "Arabic Grammar (Nahw)",
      "Core Nahw concepts for analysing Arabic sentences.",
      [
        "Introduction to Nahw",
        "Ism, Fi'l and Harf",
        "Nominal sentences",
        "Verbal sentences",
        "Mubtada and Khabar",
        "Subject and object",
        "I'rab",
        "Case endings",
        "Sentence structures",
      ],
      {
        difficulty: "INTERMEDIATE",
        programmeTags: ["2027-Q2"],
        prerequisiteSlugs: ["introduction-to-arabic", "arabic-reading-and-writing"],
      },
    ),
    singleModuleCourse(
      "Arabic Morphology (Sarf)",
      "Root-and-pattern morphology for verbs and derived forms.",
      [
        "Introduction to Sarf",
        "Root letters",
        "Verb patterns",
        "Past tense",
        "Present tense",
        "Commands",
        "Derived forms",
        "Nouns and participles",
      ],
      {
        difficulty: "INTERMEDIATE",
        programmeTags: ["2027-Q2"],
        prerequisiteSlugs: ["arabic-grammar-nahw"],
      },
    ),
    singleModuleCourse(
      "Quranic Arabic",
      "Apply Arabic tools to Quranic vocabulary and structures. Do not invent verse meanings.",
      [
        "Common Quranic vocabulary",
        "Quranic sentence structures",
        "Grammatical analysis",
        "Frequently occurring expressions",
        "Reading and analysing selected Quranic passages",
      ],
      {
        difficulty: "INTERMEDIATE",
        programmeTags: ["2027-Q2"],
        prerequisiteSlugs: ["arabic-grammar-nahw", "arabic-morphology-sarf"],
      },
    ),
    singleModuleCourse(
      "Classical Arabic",
      "Bridge toward classical texts and scholarly terminology.",
      [
        "Classical vocabulary",
        "Classical sentence structures",
        "Reading traditional texts",
        "Understanding scholarly terminology",
      ],
      {
        difficulty: "ADVANCED",
        programmeTags: ["2027-Q3"],
        prerequisiteSlugs: ["quranic-arabic"],
      },
    ),
  ];

  for (const [index, course] of courses.entries()) {
    await upsertCourseTree(ctx, subjectId, course, index);
  }
}
