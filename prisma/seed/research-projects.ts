import type { SeedCtx } from "./helpers";

type ProjectSeed = {
  title: string;
  mainQuestion: string;
  objectives: string;
  methodology: string;
  status: "IDEA" | "PLANNED";
  questions: string[];
};

const PROJECTS: ProjectSeed[] = [
  {
    title: "Origins and Creation of Humanity",
    mainQuestion: "How do scriptural creation narratives and scientific accounts of human origins relate as distinct knowledge claims?",
    objectives:
      "Related departments: D, F, H.\nClarify categories of evidence.\nMap scriptural texts vs scientific consensus vs open questions.\nAvoid forced harmonisation without methodological clarity.",
    methodology:
      "Literature review of recognised Tafsir and scientific summaries (NASA/Smithsonian/textbooks).\nSeparate theological, historical, and scientific claims in a matrix.\nSource categories: scripture, scholarly interpretation, academic publication.",
    status: "PLANNED",
    questions: [
      "Which scriptural passages are primary for this inquiry?",
      "What does current scientific consensus claim, and what remains open?",
      "Where do popular apologetic claims exceed the evidence?",
    ],
  },
  {
    title: "Adam (AS) and the Beginning of Human History",
    mainQuestion: "What can be responsibly said about Adam (AS) from Quranic revelation versus historical/archaeological methods?",
    objectives: "Related departments: D, B, F.\nCollect Quranic references.\nMark non-Quranic narratives by reliability.\nNo invented chronology.",
    methodology: "Quran concordance + Tafsir survey + explicit uncertainty log.",
    status: "PLANNED",
    questions: [
      "Which Quranic passages name Adam (AS)?",
      "Which later reports require authenticity checks?",
      "What must remain labelled uncertain?",
    ],
  },
  {
    title: "Nuh (AS) and the Great Flood",
    mainQuestion: "How should flood narratives be studied across scripture, Near Eastern literature, and geology without collapsing categories?",
    objectives: "Related departments: D, F, H.\nCompare literary traditions carefully.\nConsult geological consensus separately.",
    methodology: "Textual comparison + secondary academic surveys; no unverified archaeological claims.",
    status: "IDEA",
    questions: [
      "What does the Quran state about Nuh (AS) and the flood?",
      "Which Near Eastern texts are commonly compared, and by whom?",
      "What do earth-science sources say about global vs regional flood hypotheses?",
    ],
  },
  {
    title: "Ibrahim (AS) and Ancient Mesopotamia",
    mainQuestion: "What historical contexts are proposed for Ibrahim (AS), and how secure is each proposal?",
    objectives: "Related departments: D, E, F.\nMap proposed geographies.\nGrade evidence strength.",
    methodology: "Seerah/Tafsir notes + Mesopotamian history handbooks + museum collections.",
    status: "PLANNED",
    questions: [
      "Which Quranic episodes are central?",
      "Which Mesopotamian contexts are scholarly hypotheses vs established facts?",
    ],
  },
  {
    title: "Musa (AS), Pharaoh and Ancient Egypt",
    mainQuestion: "How can Musa (AS) narratives be studied alongside Egyptology without inventing pharaonic identifications?",
    objectives: "Related departments: D, F, B.\nKeep Quranic narrative primary.\nTreat pharaoh identification debates as contested.",
    methodology: "Quranic study + Egyptology overviews (museum/Britannica); uncertainty table.",
    status: "PLANNED",
    questions: [
      "What does the Quran emphasise in the Musa–Pharaoh narrative?",
      "Why are specific pharaoh identifications disputed?",
    ],
  },
  {
    title: "Yusuf (AS) and Ancient Egypt",
    mainQuestion: "What literary and historical questions arise from the Yusuf (AS) narrative in Egyptian context?",
    objectives: "Related departments: D, B, F.",
    methodology: "Surah Yusuf literary study + Egypt background readings; no forced synchronisms.",
    status: "IDEA",
    questions: ["Themes of Surah Yusuf", "What Egyptian historical claims remain unverified?"],
  },
  {
    title: "The Historical Context of Isa (AS)",
    mainQuestion: "How do Islamic, Christian, and academic historical accounts of Isa/Jesus differ in claims and methods?",
    objectives: "Related departments: D, G, B.\nCompare without polemical shortcuts.",
    methodology: "Quranic portrait + NT overview + academic historical Jesus literature (secondary).",
    status: "PLANNED",
    questions: [
      "What does the Quran affirm about Isa (AS)?",
      "Which Christian claims are theological vs historical-critical?",
    ],
  },
  {
    title: "The Life and Mission of Muhammad ﷺ",
    mainQuestion: "How should a critical yet reverent Seerah study be organised using primary and classical sources?",
    objectives: "Related departments: E, B, C.",
    methodology: "Source hierarchy: Quran, Hadith (verified), classical Seerah, modern academic Seerah.",
    status: "PLANNED",
    questions: ["Which sources are primary for each episode?", "How to handle conflicting reports?"],
  },
  {
    title: "Preservation and Compilation of the Quran",
    mainQuestion: "What is the documentary and traditional evidence for Quranic compilation and transmission?",
    objectives: "Related departments: B, E.\nAvoid apologetic overclaim and revisionist overclaim alike.",
    methodology: "Classical ulum al-Quran + academic manuscript studies (secondary summaries).",
    status: "PLANNED",
    questions: ["What do traditional sources claim?", "What do manuscript studies establish?"],
  },
  {
    title: "Development of Hadith Scholarship",
    mainQuestion: "How did Hadith sciences develop, and how should authentication methods be applied today?",
    objectives: "Related departments: C.\nNever auto-label reports without verification.",
    methodology: "Hadith science primers + practice with Sunnah.com/Dorar lookups.",
    status: "PLANNED",
    questions: ["Key stages in Hadith literature", "How to document authenticity checks"],
  },
  {
    title: "The Rise and Fall of Ancient Civilisations",
    mainQuestion: "What patterns and limits appear when comparing rises and collapses of ancient civilisations?",
    objectives: "Related departments: F, H.",
    methodology: "Comparative history using World History Encyclopedia / museum sources.",
    status: "IDEA",
    questions: ["Which case studies to include?", "What counts as collapse?"],
  },
  {
    title: "Origins and Development of Judaism",
    mainQuestion: "How do Jewish self-understanding and academic historiography narrate Jewish origins and development?",
    objectives: "Related departments: G.",
    methodology: "Introductory Judaism texts + academic surveys; keep voices distinct.",
    status: "PLANNED",
    questions: ["Key periods", "Where do theological and historical accounts diverge?"],
  },
  {
    title: "Origins and Development of Christianity",
    mainQuestion: "How did early Christianity develop according to Christian tradition and academic history?",
    objectives: "Related departments: G.",
    methodology: "NT overview + church history surveys.",
    status: "PLANNED",
    questions: ["Earliest sources", "Major doctrinal developments overview"],
  },
  {
    title: "History and Development of Islamic Civilisation",
    mainQuestion: "How did Islamic civilisation develop across regions and centuries without reducing it to a single narrative?",
    objectives: "Related departments: E.",
    methodology: "Regional case studies + Golden Age historiography critique.",
    status: "PLANNED",
    questions: ["Which regions and centuries to prioritise?", "How to avoid essentialism?"],
  },
  {
    title: "Origins of the Universe and Modern Cosmology",
    mainQuestion: "What does modern cosmology establish about cosmic origins, and what remains open?",
    objectives: "Related departments: H.\nKeep philosophical/theological interpretation separate.",
    methodology: "NASA / textbook cosmology summaries + philosophy of science notes.",
    status: "PLANNED",
    questions: ["Consensus evidence list", "Open problems list", "Category mistakes to avoid"],
  },
  {
    title: "Human Evolution and Genetics",
    mainQuestion: "What does contemporary genetics and paleoanthropology claim about human origins?",
    objectives: "Related departments: H, F.",
    methodology: "Textbook genetics + Smithsonian/academic overviews; mark controversies.",
    status: "IDEA",
    questions: ["Consensus claims", "Contested claims", "How this interacts with theological study"],
  },
  {
    title: "Archaeological Evidence of Ancient Civilisations",
    mainQuestion: "How should archaeological evidence be used when studying ancient civilisations connected to scripture?",
    objectives: "Related departments: F, H, D.",
    methodology: "Archaeology method primers + museum collections; refuse sensational claims.",
    status: "PLANNED",
    questions: ["What can archaeology prove or not prove?", "Case study selection"],
  },
  {
    title: "Relationship Between Scientific Knowledge and Religious Interpretation",
    mainQuestion: "What methodological models best describe the relationship between scientific knowledge and religious interpretation?",
    objectives: "Related departments: H, G, B.",
    methodology: "Philosophy of religion + science-and-religion model literature; case studies.",
    status: "PLANNED",
    questions: [
      "Which relationship models are in play?",
      "Which case studies illuminate category errors?",
    ],
  },
];

export async function seedResearchProjects(ctx: SeedCtx) {
  for (const [index, project] of PROJECTS.entries()) {
    const existing = await ctx.prisma.researchProject.findFirst({
      where: { userId: ctx.userId, title: project.title },
    });

    const row =
      existing ??
      (await ctx.prisma.researchProject.create({
        data: {
          userId: ctx.userId,
          title: project.title,
          mainQuestion: project.mainQuestion,
          objectives: project.objectives,
          methodology: project.methodology,
          status: project.status,
          sortOrder: index,
        },
      }));

    if (existing) {
      await ctx.prisma.researchProject.update({
        where: { id: existing.id },
        data: {
          mainQuestion: project.mainQuestion,
          objectives: project.objectives,
          methodology: project.methodology,
          status: project.status,
          sortOrder: index,
          // never write conclusion
        },
      });
    }

    for (const [qIndex, question] of project.questions.entries()) {
      const qExisting = await ctx.prisma.researchQuestion.findFirst({
        where: { userId: ctx.userId, projectId: row.id, question },
      });
      if (qExisting) {
        await ctx.prisma.researchQuestion.update({
          where: { id: qExisting.id },
          data: { sortOrder: qIndex },
        });
      } else {
        await ctx.prisma.researchQuestion.create({
          data: {
            userId: ctx.userId,
            projectId: row.id,
            question,
            sortOrder: qIndex,
          },
        });
      }
    }
  }
}
