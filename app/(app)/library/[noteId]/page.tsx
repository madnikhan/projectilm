import Link from "next/link";
import { notFound } from "next/navigation";
import { NoteEditorLazy } from "@/components/library/note-editor-lazy";
import { AttachmentsPanel } from "@/components/shared/attachments-panel";
import { PageHeader } from "@/components/shared/page-header";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requireUser } from "@/lib/auth";
import { getKnowledgeNote } from "@/lib/library/queries";
import { listAttachmentsForEntity } from "@/lib/research/queries";

type PageProps = {
  params: Promise<{ noteId: string }>;
};

export async function generateMetadata({ params }: PageProps) {
  const { noteId } = await params;
  return { title: `Note · ${noteId.slice(0, 8)}` };
}

export default async function KnowledgeNotePage({ params }: PageProps) {
  const user = await requireUser();
  const { noteId } = await params;
  const note = await getKnowledgeNote(user.id, noteId);
  if (!note) notFound();

  const attachments = await listAttachmentsForEntity(
    user.id,
    "KNOWLEDGE_NOTE",
    note.id,
  );

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6">
      <PageHeader
        title={note.title}
        description={note.folderPath ? `Folder · ${note.folderPath}` : "Knowledge note"}
        actions={
          <Link href="/library" className="text-sm text-muted-foreground hover:text-foreground">
            ← Library
          </Link>
        }
      />

      <NoteEditorLazy note={note} />

      <div className="grid gap-4 md:grid-cols-2">
        <Card className="shadow-none">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Outbound links</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {note.connectionsFrom.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No `[[wikilinks]]` resolved yet. Save after linking existing note titles.
              </p>
            ) : (
              note.connectionsFrom.map((edge) => (
                <Link
                  key={edge.id}
                  href={`/library/${edge.toNote.id}`}
                  className="flex items-center justify-between rounded-xl border border-border px-3 py-2 text-sm hover:border-primary/40"
                >
                  <span>{edge.toNote.title}</span>
                  <Badge variant="outline" className="rounded-full text-[10px]">
                    {edge.label ?? "wikilink"}
                  </Badge>
                </Link>
              ))
            )}
          </CardContent>
        </Card>

        <Card className="shadow-none">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Backlinks</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {note.connectionsTo.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Nothing links here yet.
              </p>
            ) : (
              note.connectionsTo.map((edge) => (
                <Link
                  key={edge.id}
                  href={`/library/${edge.fromNote.id}`}
                  className="flex items-center justify-between rounded-xl border border-border px-3 py-2 text-sm hover:border-primary/40"
                >
                  <span>{edge.fromNote.title}</span>
                  <Badge variant="outline" className="rounded-full text-[10px]">
                    backlink
                  </Badge>
                </Link>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      <Card className="shadow-none">
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Attachments</CardTitle>
        </CardHeader>
        <CardContent>
          <AttachmentsPanel
            entityType="KNOWLEDGE_NOTE"
            entityId={note.id}
            items={attachments}
          />
        </CardContent>
      </Card>
    </div>
  );
}
