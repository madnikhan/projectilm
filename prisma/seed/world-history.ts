import type { SeedCtx } from "./helpers";
import { singleModuleCourse, upsertCourseTree, type CourseSpec } from "./helpers";

export async function seedWorldHistory(ctx: SeedCtx, subjectId: string) {
  const items: Array<{
    name: string;
    description: string;
    topics: string[];
    tags?: string[];
    difficulty?: "BEGINNER" | "INTERMEDIATE" | "ADVANCED";
  }> = [
    {
      name: "Introduction to Human History",
      description: "Methods, sources, and scales of historical study.",
      topics: ["What counts as historical evidence", "Chronology and periodisation", "Primary vs secondary sources", "Bias and interpretation"],
      tags: ["2027-Q1"],
    },
    {
      name: "Prehistoric Humanity",
      description: "Prehistory overview; separate archaeological evidence from speculation.",
      topics: ["Paleolithic overview", "Neolithic transitions", "Material culture", "Open research questions"],
      tags: ["2027-Q1"],
    },
    {
      name: "Early Human Civilisations",
      description: "Traits of early complex societies.",
      topics: ["Urbanisation", "Writing systems overview", "Trade and states", "Comparative methods"],
      tags: ["2027-Q1", "2027-Q2"],
    },
    {
      name: "Ancient Mesopotamia",
      description: "Mesopotamian civilisations with museum and encyclopedia sources.",
      topics: ["Sumer overview", "Akkad and Babylon overview", "Assyria overview", "Religion and law texts overview"],
      tags: ["2027-Q1", "2027-Q2"],
    },
    {
      name: "Ancient Egypt",
      description: "Pharaonic Egypt overview—avoid pseudo-history.",
      topics: ["Nile context", "Kingdom periods overview", "Religion and society", "Sources and archaeology"],
      tags: ["2027-Q2"],
    },
    {
      name: "Indus Valley Civilisation",
      description: "Harappan civilisation; note undeciphered script limits.",
      topics: ["Urban planning", "Trade networks", "Script problem", "Decline hypotheses"],
      tags: ["2027-Q2"],
      difficulty: "INTERMEDIATE",
    },
    {
      name: "Ancient China",
      description: "Early Chinese civilisation overview.",
      topics: ["Early dynasties overview", "Writing and bureaucracy", "Philosophy overview", "Material culture"],
      tags: ["2027-Q2"],
    },
    {
      name: "Ancient Persia",
      description: "Iranian empires overview.",
      topics: ["Achaemenid overview", "Administration and roads", "Religion overview", "Sources"],
      tags: ["2027-Q2"],
    },
    {
      name: "Ancient Greece",
      description: "Greek world overview.",
      topics: ["Polis and politics", "Philosophy and science", "Culture", "Hellenistic aftermath"],
      tags: ["2027-Q2", "2027-Q3"],
    },
    {
      name: "Roman Civilisation",
      description: "Rome from republic to empire overview.",
      topics: ["Republic", "Empire", "Law and society", "Late antique transition"],
      tags: ["2027-Q3"],
    },
    {
      name: "Late Antiquity",
      description: "Transformations across the Mediterranean and Near East.",
      topics: ["Political transformations", "Religious landscapes", "Economic change", "Source problems"],
      tags: ["2027-Q3"],
      difficulty: "INTERMEDIATE",
    },
    {
      name: "Medieval World",
      description: "Global medieval overview beyond Europe-only narratives.",
      topics: ["Afro-Eurasian connections", "States and empires", "Trade and knowledge", "Regional case studies"],
      tags: ["2027-Q3"],
    },
    {
      name: "Renaissance",
      description: "Renaissance and early modern intellectual change—contextualise Eurocentrism.",
      topics: ["Humanism", "Art and science", "Print culture", "Global contacts"],
      tags: ["2027-Q3"],
    },
    {
      name: "Early Modern World",
      description: "Empires, exchange, and early globalisation.",
      topics: ["Gunpowder empires overview", "Atlantic world overview", "Indian Ocean networks", "Knowledge and maps"],
      tags: ["2027-Q3"],
      difficulty: "INTERMEDIATE",
    },
    {
      name: "Industrial Revolution",
      description: "Industrialisation and social change.",
      topics: ["Technological change", "Labour and society", "Global impacts", "Environmental effects"],
      tags: ["2027-Q4"],
    },
    {
      name: "Modern World History",
      description: "Nineteenth–twenty-first century themes for further structured study.",
      topics: ["Nation-states and empires", "World wars overview", "Decolonisation", "Contemporary global issues"],
      tags: ["2027-Q4"],
      difficulty: "ADVANCED",
    },
  ];

  for (const [index, item] of items.entries()) {
    await upsertCourseTree(
      ctx,
      subjectId,
      singleModuleCourse(item.name, item.description, item.topics, {
        difficulty: item.difficulty ?? "BEGINNER",
        programmeTags: item.tags,
      }),
      index,
    );
  }
}
