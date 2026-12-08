import type { SeedCtx } from "./helpers";

type ResourceSeed = {
  title: string;
  author?: string;
  url: string;
  sourceType:
    | "PRIMARY_SOURCE"
    | "ACADEMIC_PUBLICATION"
    | "SCHOLARLY_INTERPRETATION"
    | "HISTORICAL_EVIDENCE"
    | "SECONDARY_SOURCE";
  notes: string;
};

const RESOURCES: ResourceSeed[] = [
  {
    title: "Quran.com",
    url: "https://quran.com",
    sourceType: "PRIMARY_SOURCE",
    notes: "Quran text and translations. Related courses: introduction-to-the-quran, surah studies.",
  },
  {
    title: "Quranic Arabic Corpus",
    url: "https://corpus.quran.com",
    sourceType: "SECONDARY_SOURCE",
    notes: "Word-by-word grammar resource. Related: quranic-arabic, arabic-grammar-nahw.",
  },
  {
    title: "Sunnah.com",
    url: "https://sunnah.com",
    sourceType: "PRIMARY_SOURCE",
    notes: "Hadith collections interface. Verify grades carefully. Related: hadith academy courses.",
  },
  {
    title: "Dorar",
    url: "https://dorar.net",
    sourceType: "SECONDARY_SOURCE",
    notes: "Hadith reference portal. Related: hadith-authentication, hadith-sciences.",
  },
  {
    title: "World History Encyclopedia",
    url: "https://www.worldhistory.org",
    sourceType: "SECONDARY_SOURCE",
    notes: "General ancient/world history articles. Related: world-history courses.",
  },
  {
    title: "British Museum",
    url: "https://www.britishmuseum.org",
    sourceType: "HISTORICAL_EVIDENCE",
    notes: "Collections and object records. Related: archaeology, ancient civilisations.",
  },
  {
    title: "Metropolitan Museum of Art",
    url: "https://www.metmuseum.org",
    sourceType: "HISTORICAL_EVIDENCE",
    notes: "Collections. Related: ancient technology, world history.",
  },
  {
    title: "Encyclopaedia Britannica",
    url: "https://www.britannica.com",
    sourceType: "SECONDARY_SOURCE",
    notes: "Reference overviews. Cross-check specialised topics.",
  },
  {
    title: "NASA",
    url: "https://www.nasa.gov",
    sourceType: "ACADEMIC_PUBLICATION",
    notes: "Astronomy/cosmology public science. Related: astronomy, cosmology.",
  },
  {
    title: "Smithsonian",
    url: "https://www.si.edu",
    sourceType: "HISTORICAL_EVIDENCE",
    notes: "Museums and research portals. Related: human origins, anthropology.",
  },
  {
    title: "Madinah Arabic (resource pointer)",
    url: "https://www.madinaharabic.com",
    sourceType: "SECONDARY_SOURCE",
    author: "Various",
    notes:
      "Arabic learning resource pointer. No ISBN invented. Related: introduction-to-arabic, arabic-reading-and-writing.",
  },
  {
    title: "Arabic 101 (resource pointer)",
    url: "https://arabic101.org",
    sourceType: "SECONDARY_SOURCE",
    notes: "Arabic learning resource pointer. Related: arabic academy beginner courses.",
  },
];

export async function seedResources(ctx: SeedCtx) {
  for (const resource of RESOURCES) {
    const existing = await ctx.prisma.source.findFirst({
      where: { userId: ctx.userId, title: resource.title, url: resource.url },
    });
    const data = {
      author: resource.author ?? null,
      sourceType: resource.sourceType,
      verificationStatus: "VERIFIED" as const,
      notes: resource.notes,
      url: resource.url,
      title: resource.title,
    };
    if (existing) {
      await ctx.prisma.source.update({ where: { id: existing.id }, data });
    } else {
      await ctx.prisma.source.create({
        data: { userId: ctx.userId, ...data },
      });
    }
  }
}
