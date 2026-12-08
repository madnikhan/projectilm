import type { SeedCtx } from "./helpers";
import { singleModuleCourse, upsertCourseTree, type CourseSpec } from "./helpers";

export async function seedIslamicHistory(ctx: SeedCtx, subjectId: string) {
  const courses: CourseSpec[] = [
    singleModuleCourse(
      "Arabia Before Islam",
      "Pre-Islamic Arabian context using recognised historical sources; mark disputed claims.",
      [
        "Geography and peoples",
        "Trade and social structures",
        "Religious landscape before Islam",
        "Sources and historiography challenges",
      ],
      { difficulty: "BEGINNER", programmeTags: ["2027-Q1"] },
    ),
    singleModuleCourse(
      "Life of Prophet Muhammad ﷺ",
      "Seerah overview with careful sourcing. Prefer primary and classical Seerah works over popular summaries.",
      [
        "Sources for Seerah study",
        "Early life overview",
        "Prophethood overview",
        "Major phases of the mission",
        "Character and teachings overview",
      ],
      { difficulty: "BEGINNER", programmeTags: ["2027-Q3"] },
    ),
    singleModuleCourse(
      "Revelation and the Makkah Period",
      "Makkan phase themes and events—verify dates and reports.",
      ["Beginning of revelation", "Early community", "Opposition and steadfastness", "Key Makkan lessons"],
      { difficulty: "INTERMEDIATE", programmeTags: ["2027-Q3"] },
    ),
    singleModuleCourse(
      "Hijrah and Madinah",
      "Migration and Madinan foundations.",
      ["Hijrah", "Madinan society", "Constitutional and communal foundations", "Key Madinan lessons"],
      { difficulty: "INTERMEDIATE", programmeTags: ["2027-Q3"] },
    ),
    singleModuleCourse(
      "Major Events in the Prophetic Period",
      "Survey of major events with source discipline.",
      ["Selecting events for study", "Military and diplomatic episodes overview", "Treaty and conflict ethics", "Uncertainties in reports"],
      { difficulty: "INTERMEDIATE", programmeTags: ["2027-Q3"] },
    ),
    singleModuleCourse(
      "Abu Bakr and Umar (RA)",
      "Early caliphal period—distinguish established narrative from disputed details.",
      ["Abu Bakr (RA) overview", "Umar (RA) overview", "Administrative themes", "Source evaluation"],
      { difficulty: "INTERMEDIATE", programmeTags: ["2027-Q3"] },
    ),
    singleModuleCourse(
      "Uthman and Ali (RA)",
      "Later Rashidun period with careful treatment of fitnah narratives.",
      ["Uthman (RA) overview", "Ali (RA) overview", "Contested narratives and methodology", "Lessons in unity and justice"],
      { difficulty: "ADVANCED", programmeTags: ["2027-Q3"] },
    ),
    singleModuleCourse(
      "Rashidun Caliphate",
      "Synthesis of the Rashidun era.",
      ["Political overview", "Expansion and administration", "Social and religious developments", "Historiography"],
      { difficulty: "INTERMEDIATE", programmeTags: ["2027-Q3"] },
    ),
    singleModuleCourse(
      "Umayyad Caliphate",
      "Umayyad political and cultural overview.",
      ["Rise of the Umayyads", "Administration and society", "Cultural developments", "Sources and debates"],
      { difficulty: "INTERMEDIATE", programmeTags: ["2027-Q3"] },
    ),
    singleModuleCourse(
      "Abbasid Caliphate",
      "Abbasid period overview.",
      ["Abbasid rise", "Baghdad and institutions", "Intellectual life overview", "Later Abbasid challenges"],
      { difficulty: "INTERMEDIATE", programmeTags: ["2027-Q3"] },
    ),
    singleModuleCourse(
      "Islamic Golden Age",
      "Learning, translation, and scientific culture—avoid romanticised myths; use academic histories.",
      ["Translation movements", "Institutions of learning", "Major fields of inquiry", "Limits of the 'Golden Age' label"],
      { difficulty: "INTERMEDIATE", programmeTags: ["2027-Q3", "2027-Q4"] },
    ),
    singleModuleCourse(
      "Islamic Scholarship and Scientific Contributions",
      "Scholars and sciences in Islamic civilisation.",
      ["Religious sciences overview", "Natural sciences overview", "Transmission of knowledge", "Case studies (learner-sourced)"],
      { difficulty: "INTERMEDIATE", programmeTags: ["2027-Q4"] },
    ),
    singleModuleCourse(
      "Seljuk and Ottoman History",
      "Later imperial and regional history overview.",
      ["Seljuk overview", "Ottoman rise", "Institutions and society", "Late Ottoman transformations"],
      { difficulty: "INTERMEDIATE", programmeTags: ["2027-Q3"] },
    ),
    singleModuleCourse(
      "Modern Islamic History",
      "Colonial and post-colonial eras; keep regional diversity in view.",
      ["Nineteenth-century transformations", "Reform and revival movements", "Nation-states and societies", "Contemporary themes for further research"],
      { difficulty: "ADVANCED", programmeTags: ["2027-Q4"] },
    ),
  ];

  for (const [index, course] of courses.entries()) {
    await upsertCourseTree(ctx, subjectId, course, index);
  }
}
