import Link from "next/link";
import { Library } from "lucide-react";
import { CreateNoteForm } from "@/components/library/create-note-form";
import { NotesGraph } from "@/components/library/notes-graph";
import { WorkspaceSearch } from "@/components/library/workspace-search";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { requireUser } from "@/lib/auth";
import {
  getNotesGraph,
  listKnowledgeNotes,
  searchWorkspace,
} from "@/lib/library/queries";

export const metadata = { title: "Library" };

type PageProps = {
  searchParams: Promise<{ q?: string }>;
};

export default async function LibraryPage({ searchParams }: PageProps) {
  const user = await requireUser();
  const { q } = await searchParams;
  const query = (q ?? "").trim();

  const [notes, graph, hits] = await Promise.all([
    listKnowledgeNotes(user.id),
    getNotesGraph(user.id),
    query ? searchWorkspace(user.id, query) : Promise.resolve([]),
  ]);

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6">
      <PageHeader
        title="Knowledge Library"
        description="Notes with folders, tags, [[wikilinks]], backlinks, and workspace search."
        actions={<CreateNoteForm />}
      />

      <WorkspaceSearch initialQuery={query} hits={hits} />

      <section className="space-y-3">
        <h2 className="text-sm font-medium tracking-wide text-muted-foreground uppercase">
          Connection graph
        </h2>
        <NotesGraph notes={graph.notes} connections={graph.connections} />
      </section>

      {notes.length === 0 ? (
        <EmptyState
          icon={Library}
          title="No notes yet"
          description="Create a note and link related ideas with [[Note Title]] syntax."
        />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {notes.map((note) => (
            <Link key={note.id} href={`/library/${note.id}`} className="group">
              <Card className="h-full shadow-none transition-colors group-hover:border-primary/40">
                <CardHeader className="space-y-2">
                  <div className="flex items-start justify-between gap-3">
                    <CardTitle className="text-base">
                      {note.isPinned ? (
                        <span className="mr-1 text-primary" aria-label="Pinned">
                          ★
                        </span>
                      ) : null}
                      {note.title}
                    </CardTitle>
                    {(note.folderPath || note.category) && (
                      <Badge variant="outline" className="shrink-0 rounded-full text-[10px]">
                        {note.folderPath ?? note.category}
                      </Badge>
                    )}
                  </div>
                  <CardDescription>
                    {note.tags.length > 0 ? note.tags.join(", ") : "No tags"}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-xs text-muted-foreground">
                    {note._count.connectionsFrom} outbound · {note._count.connectionsTo}{" "}
                    backlinks
                  </p>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
