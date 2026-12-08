import { prisma } from "@/lib/db";
import { slugify } from "@/lib/slug";
import { parseWikiLinksFromContent } from "@/lib/services/wikilinks";

function parseTags(raw?: string | null) {
  if (!raw) return [] as string[];
  return raw
    .split(",")
    .map((tag) => tag.trim())
    .filter(Boolean)
    .slice(0, 30);
}

export { parseTags };

/** Rebuild outbound NoteConnection rows from wikilinks in note content/title. */
export async function syncNoteConnections(args: {
  userId: string;
  noteId: string;
  title: string;
  content: unknown;
}) {
  const links = parseWikiLinksFromContent(args.content, args.title);
  const targets = links.map((link) => link.target);

  const existingNotes = await prisma.knowledgeNote.findMany({
    where: {
      userId: args.userId,
      OR: [
        { title: { in: targets, mode: "insensitive" } },
        { slug: { in: targets.map((t) => slugify(t)) } },
      ],
    },
    select: { id: true, title: true, slug: true },
  });

  const byTitle = new Map(existingNotes.map((n) => [n.title.toLowerCase(), n.id]));
  const bySlug = new Map(existingNotes.map((n) => [n.slug, n.id]));

  const toIds = new Set<string>();
  for (const target of targets) {
    const id =
      byTitle.get(target.toLowerCase()) ?? bySlug.get(slugify(target)) ?? null;
    if (id && id !== args.noteId) toIds.add(id);
  }

  await prisma.$transaction(async (tx) => {
    await tx.noteConnection.deleteMany({ where: { fromNoteId: args.noteId } });
    if (toIds.size === 0) return;
    await tx.noteConnection.createMany({
      data: [...toIds].map((toNoteId) => ({
        fromNoteId: args.noteId,
        toNoteId,
        label: "wikilink",
      })),
      skipDuplicates: true,
    });
  });
}
