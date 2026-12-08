import type { SeedCtx } from "./helpers";
import { singleModuleCourse, upsertCourseTree, type CourseSpec } from "./helpers";

export async function seedSciencePhilosophy(ctx: SeedCtx, subjectId: string) {
  const courses: CourseSpec[] = [
    singleModuleCourse(
      "Introduction to Scientific Thinking",
      "Evidence, hypothesis, and uncertainty. Separate consensus, open questions, and philosophy.",
      [
        "Observation and measurement",
        "Hypothesis and testing",
        "Scientific consensus vs dissent",
        "Common reasoning errors",
      ],
      { difficulty: "BEGINNER", programmeTags: ["2027-Q4"] },
    ),
    singleModuleCourse(
      "History of Science",
      "Global history of scientific inquiry.",
      [
        "Ancient science overview",
        "Medieval transmission of knowledge",
        "Scientific revolution overview",
        "Modern science institutions",
      ],
      { difficulty: "INTERMEDIATE", programmeTags: ["2027-Q4"] },
    ),
    singleModuleCourse(
      "Astronomy",
      "Observational astronomy foundations (NASA and textbook sources).",
      [
        "Celestial sphere and coordinates",
        "Solar system overview",
        "Stars and galaxies overview",
        "Observation practice notes",
      ],
      { difficulty: "BEGINNER", programmeTags: ["2027-Q4"] },
    ),
    singleModuleCourse(
      "Cosmology",
      "Modern cosmology; present consensus and open questions separately.",
      [
        "Expanding universe overview",
        "Cosmic microwave background overview",
        "Dark matter and dark energy as open research",
        "Limits of current models",
      ],
      { difficulty: "INTERMEDIATE", programmeTags: ["2027-Q4"] },
    ),
    singleModuleCourse(
      "Origin and Evolution of the Universe",
      "Big Bang framework and research frontiers—no theological conclusions smuggled in as science.",
      [
        "Big Bang evidence overview",
        "Timeline of early universe (standard model)",
        "Open questions",
        "How to read popular science critically",
      ],
      { difficulty: "INTERMEDIATE", programmeTags: ["2027-Q4"] },
    ),
    singleModuleCourse(
      "Earth and Planetary Science",
      "Earth systems and planetary comparison.",
      [
        "Earth structure overview",
        "Plate tectonics overview",
        "Climate system overview",
        "Comparative planetology",
      ],
      { difficulty: "BEGINNER", programmeTags: ["2027-Q4"] },
    ),
    singleModuleCourse(
      "Archaeology",
      "Archaeological methods and ethics.",
      [
        "Excavation and survey methods",
        "Dating methods overview",
        "Interpretation limits",
        "Ethics and heritage",
      ],
      { difficulty: "INTERMEDIATE", programmeTags: ["2027-Q4"] },
    ),
    singleModuleCourse(
      "Anthropology",
      "Cultural and biological anthropology overview.",
      [
        "What anthropologists study",
        "Ethnography overview",
        "Kinship and culture concepts",
        "Ethics of fieldwork",
      ],
      { difficulty: "BEGINNER", programmeTags: ["2027-Q4"] },
    ),
    singleModuleCourse(
      "Human Origins",
      "Paleoanthropology overview; mark contested hypotheses clearly.",
      [
        "Fossil record overview",
        "Hominin timeline (consensus sketch)",
        "Contested interpretations",
        "Reading museum and academic sources",
      ],
      { difficulty: "INTERMEDIATE", programmeTags: ["2027-Q4"] },
    ),
    singleModuleCourse(
      "Evolution and Genetics",
      "Evolutionary biology and genetics consensus vs open research.",
      [
        "Mendelian and molecular genetics overview",
        "Natural selection overview",
        "Human genetic variation overview",
        "Philosophical questions reserved for philosophy courses",
      ],
      { difficulty: "INTERMEDIATE", programmeTags: ["2027-Q4"] },
    ),
    singleModuleCourse(
      "Ancient Technology",
      "Technologies of ancient societies.",
      [
        "Tools and materials",
        "Agriculture and engineering",
        "Writing and information tech",
        "Case studies from museums",
      ],
      { difficulty: "BEGINNER", programmeTags: ["2027-Q2", "2027-Q4"] },
    ),
    singleModuleCourse(
      "Philosophy",
      "Introductory philosophy tools.",
      [
        "Logic and argument",
        "Epistemology overview",
        "Ethics overview",
        "Metaphysics overview",
      ],
      { difficulty: "BEGINNER", programmeTags: ["2027-Q4"] },
    ),
    singleModuleCourse(
      "Philosophy of Religion",
      "Philosophical analysis of religious language and arguments—distinct from theology.",
      [
        "Religious language",
        "Classical arguments overview",
        "Problem of evil overview",
        "Faith and reason debates",
      ],
      { difficulty: "ADVANCED", programmeTags: ["2027-Q4"] },
    ),
    singleModuleCourse(
      "Science and Religion",
      "Models of relationship between scientific and religious discourse.",
      [
        "Conflict / independence / dialogue / integration models",
        "Case studies method",
        "Avoiding category mistakes",
        "Independent research planning",
      ],
      { difficulty: "ADVANCED", programmeTags: ["2027-Q4"] },
    ),
  ];

  for (const [index, course] of courses.entries()) {
    await upsertCourseTree(ctx, subjectId, course, index);
  }
}
