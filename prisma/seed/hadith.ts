import type { SeedCtx } from "./helpers";
import { singleModuleCourse, upsertCourseTree, type CourseSpec } from "./helpers";

export async function seedHadith(ctx: SeedCtx, subjectId: string) {
  const courses: CourseSpec[] = [
    singleModuleCourse(
      "Introduction to Hadith",
      "Definitions, structure, and early transmission—without labelling individual reports.",
      [
        "Definition of Hadith",
        "Sunnah",
        "Hadith structure",
        "Isnad",
        "Matn",
        "Early transmission",
      ],
      { difficulty: "BEGINNER", programmeTags: ["2027-Q1"] },
    ),
    singleModuleCourse(
      "Hadith Sciences",
      "Technical classifications used in Hadith scholarship. Apply labels only with verified sources.",
      [
        "Sahih",
        "Hasan",
        "Da'if",
        "Mawdu",
        "Mutawatir",
        "Ahad",
        "Mursal",
        "Mu'allaq",
      ],
      {
        difficulty: "INTERMEDIATE",
        programmeTags: ["2027-Q3"],
        prerequisiteSlugs: ["introduction-to-hadith"],
      },
    ),
    singleModuleCourse(
      "Hadith Authentication",
      "Methods of narrator criticism and chain evaluation. Prefer recognised references (e.g. Sunnah.com, Dorar) over memory.",
      [
        "Narrator reliability",
        "Chain continuity",
        "Ilm al-Rijal",
        "Jarh wa Ta'dil",
        "Hadith criticism",
      ],
      {
        difficulty: "ADVANCED",
        programmeTags: ["2027-Q3"],
        prerequisiteSlugs: ["hadith-sciences"],
      },
    ),
    singleModuleCourse(
      "Major Hadith Collections",
      "Orientation to major collections and how to navigate them carefully.",
      [
        "Sahih al-Bukhari",
        "Sahih Muslim",
        "Sunan Abu Dawud",
        "Jami' al-Tirmidhi",
        "Sunan al-Nasa'i",
        "Sunan Ibn Majah",
        "Muwatta Imam Malik",
        "Musnad Ahmad",
      ],
      {
        difficulty: "INTERMEDIATE",
        programmeTags: ["2027-Q3"],
        prerequisiteSlugs: ["introduction-to-hadith"],
      },
    ),
    singleModuleCourse(
      "Hadith Studies",
      "Selected study practice: explanation, context, commentary, and lessons—verify authenticity before teaching claims.",
      [
        "Selecting a Hadith for study",
        "Explanation method",
        "Historical and textual context",
        "Classical commentary overview",
        "Practical lessons and ethics of citation",
      ],
      {
        difficulty: "INTERMEDIATE",
        programmeTags: ["2027-Q3", "2027-Q4"],
        prerequisiteSlugs: ["hadith-sciences"],
      },
    ),
  ];

  for (const [index, course] of courses.entries()) {
    await upsertCourseTree(ctx, subjectId, course, index);
  }
}
