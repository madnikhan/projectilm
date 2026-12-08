import type { SeedCtx } from "./helpers";
import { singleModuleCourse, upsertCourseTree, type CourseSpec } from "./helpers";

export async function seedComparativeReligion(ctx: SeedCtx, subjectId: string) {
  const courses: CourseSpec[] = [
    singleModuleCourse(
      "Introduction to Religious Studies",
      "Academic methods for studying religions. Separate insider theological claims from historical analysis.",
      [
        "What is religious studies?",
        "Insider vs outsider perspectives",
        "Key concepts and definitions",
        "Ethics of comparison",
      ],
      { difficulty: "BEGINNER", programmeTags: ["2027-Q2"] },
    ),
    singleModuleCourse(
      "Ancient Religious Traditions",
      "Survey of ancient Near Eastern and Mediterranean religious traditions.",
      [
        "Ancient Near Eastern religions overview",
        "Egyptian religion overview",
        "Greco-Roman religion overview",
        "Comparative themes and limits",
      ],
      { difficulty: "INTERMEDIATE", programmeTags: ["2027-Q2"] },
    ),
    singleModuleCourse(
      "Introduction to Judaism",
      "Judaism’s own theological self-understanding alongside academic framing.",
      [
        "Core beliefs and practices (overview)",
        "Scripture and tradition",
        "Denominational diversity overview",
        "Academic study approaches",
      ],
      { difficulty: "BEGINNER", programmeTags: ["2027-Q2", "2027-Q4"] },
    ),
    singleModuleCourse(
      "History of Judaism",
      "Historical development with careful periodisation.",
      [
        "Ancient Israelite religion historiography",
        "Second Temple period overview",
        "Rabbinic Judaism overview",
        "Medieval and modern developments overview",
      ],
      {
        difficulty: "INTERMEDIATE",
        programmeTags: ["2027-Q4"],
        prerequisiteSlugs: ["introduction-to-judaism"],
      },
    ),
    singleModuleCourse(
      "Introduction to Christianity",
      "Christian theological claims distinguished from historical-critical study.",
      [
        "Core beliefs overview",
        "New Testament overview",
        "Church and tradition overview",
        "Academic approaches",
      ],
      { difficulty: "BEGINNER", programmeTags: ["2027-Q4"] },
    ),
    singleModuleCourse(
      "History of Christianity",
      "Historical development of Christian communities.",
      [
        "Early Christianity overview",
        "Councils and creeds overview",
        "Medieval Christianity overview",
        "Reformation and modern Christianity overview",
      ],
      {
        difficulty: "INTERMEDIATE",
        programmeTags: ["2027-Q4"],
        prerequisiteSlugs: ["introduction-to-christianity"],
      },
    ),
    singleModuleCourse(
      "Introduction to Islam",
      "Islamic belief and practice overview for comparative study context.",
      [
        "Tawhid and prophecy overview",
        "Scripture and Sunnah overview",
        "Pillars and practice overview",
        "Diversity within Islamic tradition",
      ],
      { difficulty: "BEGINNER", programmeTags: ["2027-Q2", "2027-Q4"] },
    ),
    singleModuleCourse(
      "Comparative Study of Scriptures",
      "Methods for comparing scriptures without collapsing distinct claims.",
      [
        "Canon formation overview",
        "Genre and literary form",
        "Translation issues",
        "Responsible comparison checklist",
      ],
      { difficulty: "ADVANCED", programmeTags: ["2027-Q4"] },
    ),
    singleModuleCourse(
      "Comparative Theology",
      "Theological themes across traditions—keep each tradition’s voice distinct.",
      [
        "God and ultimate reality themes",
        "Prophecy and revelation themes",
        "Ethics and law themes",
        "Salvation / success / flourishing themes",
      ],
      { difficulty: "ADVANCED", programmeTags: ["2027-Q4"] },
    ),
    singleModuleCourse(
      "Religious History and Civilisation",
      "Religion, empire, and culture in long historical view.",
      [
        "Religion and political power",
        "Scholarship and institutions",
        "Art and architecture as sources",
        "Modernity and secularisation debates",
      ],
      { difficulty: "INTERMEDIATE", programmeTags: ["2027-Q4"] },
    ),
  ];

  for (const [index, course] of courses.entries()) {
    await upsertCourseTree(ctx, subjectId, course, index);
  }
}
