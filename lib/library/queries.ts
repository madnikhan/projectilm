import { prisma } from "@/lib/db";
import { buildIlikePattern, makeSnippet, type SearchHit } from "@/lib/services/search";
import { extractTextFromTipTap } from "@/lib/services/wikilinks";

export async function listKnowledgeNotes(userId: string) {
  return prisma.knowledgeNote.findMany({
    where: { userId },
    orderBy: [{ isPinned: "desc" }, { updatedAt: "desc" }],
    include: {
      _count: {
        select: {
          connectionsFrom: true,
          connectionsTo: true,
        },
      },
    },
  });
}

export async function getKnowledgeNote(userId: string, id: string) {
  return prisma.knowledgeNote.findFirst({
    where: { id, userId },
    include: {
      connectionsFrom: {
        include: { toNote: { select: { id: true, title: true, slug: true } } },
      },
      connectionsTo: {
        include: { fromNote: { select: { id: true, title: true, slug: true } } },
      },
    },
  });
}

export async function getNotesGraph(userId: string) {
  const [notes, connections] = await Promise.all([
    prisma.knowledgeNote.findMany({
      where: { userId },
      select: { id: true, title: true, slug: true, isPinned: true },
      orderBy: { title: "asc" },
    }),
    prisma.noteConnection.findMany({
      where: {
        fromNote: { userId },
      },
      select: { fromNoteId: true, toNoteId: true, label: true },
    }),
  ]);

  return { notes, connections };
}

export async function searchWorkspace(userId: string, query: string): Promise<SearchHit[]> {
  const q = query.trim();
  if (q.length < 2) return [];

  // Pattern kept for future raw SQL / tsvector upgrade path
  const _pattern = buildIlikePattern(q);
  void _pattern;

  const [notes, sources, projects, researchNotes] = await Promise.all([
    prisma.knowledgeNote.findMany({
      where: {
        userId,
        OR: [
          { title: { contains: q, mode: "insensitive" } },
          { tags: { has: q } },
          { folderPath: { contains: q, mode: "insensitive" } },
          { category: { contains: q, mode: "insensitive" } },
        ],
      },
      take: 20,
      orderBy: { updatedAt: "desc" },
    }),
    prisma.source.findMany({
      where: {
        userId,
        OR: [
          { title: { contains: q, mode: "insensitive" } },
          { author: { contains: q, mode: "insensitive" } },
          { notes: { contains: q, mode: "insensitive" } },
          { doi: { contains: q, mode: "insensitive" } },
        ],
      },
      take: 20,
      orderBy: { updatedAt: "desc" },
    }),
    prisma.researchProject.findMany({
      where: {
        userId,
        OR: [
          { title: { contains: q, mode: "insensitive" } },
          { mainQuestion: { contains: q, mode: "insensitive" } },
          { objectives: { contains: q, mode: "insensitive" } },
        ],
      },
      take: 10,
      orderBy: { updatedAt: "desc" },
    }),
    prisma.researchNote.findMany({
      where: {
        userId,
        OR: [
          { title: { contains: q, mode: "insensitive" } },
          { tags: { has: q } },
        ],
      },
      take: 10,
      orderBy: { updatedAt: "desc" },
    }),
  ]);

  // Soft content search for notes (TipTap JSON stored as Json — filter in memory for MVP)
  const contentMatched = await prisma.knowledgeNote.findMany({
    where: { userId },
    take: 100,
    orderBy: { updatedAt: "desc" },
    select: { id: true, title: true, content: true },
  });

  const contentHits = contentMatched
    .map((note) => {
      const text = extractTextFromTipTap(note.content);
      if (!text.toLowerCase().includes(q.toLowerCase())) return null;
      return {
        id: note.id,
        type: "knowledge_note" as const,
        title: note.title,
        snippet: makeSnippet(text, q),
        href: `/library/${note.id}`,
      };
    })
    .filter(Boolean) as SearchHit[];

  const hits: SearchHit[] = [
    ...notes.map((note) => ({
      id: note.id,
      type: "knowledge_note" as const,
      title: note.title,
      snippet: makeSnippet(
        [note.category, note.folderPath, note.tags.join(", ")].filter(Boolean).join(" · "),
        q,
      ),
      href: `/library/${note.id}`,
    })),
    ...contentHits,
    ...sources.map((source) => ({
      id: source.id,
      type: "source" as const,
      title: source.title,
      snippet: makeSnippet(
        [source.author, source.sourceType, source.verificationStatus, source.notes]
          .filter(Boolean)
          .join(" · "),
        q,
      ),
      href: source.researchProjectId
        ? `/research/${source.researchProjectId}`
        : "/research",
    })),
    ...projects.map((project) => ({
      id: project.id,
      type: "research_project" as const,
      title: project.title,
      snippet: makeSnippet(project.mainQuestion, q),
      href: `/research/${project.id}`,
    })),
    ...researchNotes.map((note) => ({
      id: note.id,
      type: "research_note" as const,
      title: note.title,
      snippet: makeSnippet(note.tags.join(", "), q),
      href: `/research/${note.projectId}`,
    })),
  ];

  // Dedupe by type+id
  const seen = new Set<string>();
  return hits.filter((hit) => {
    const key = `${hit.type}:${hit.id}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  }).slice(0, 40);
}
