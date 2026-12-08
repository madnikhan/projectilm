"use client";

import Placeholder from "@tiptap/extension-placeholder";
import { EditorContent, useEditor, type JSONContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { deleteKnowledgeNote, updateKnowledgeNote } from "@/lib/actions/library";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type NoteEditorProps = {
  note: {
    id: string;
    title: string;
    content: unknown;
    folderPath: string | null;
    tags: string[];
    category: string | null;
    isPinned: boolean;
  };
};

export function NoteEditor({ note }: NoteEditorProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [title, setTitle] = useState(note.title);
  const [folderPath, setFolderPath] = useState(note.folderPath ?? "");
  const [tags, setTags] = useState(note.tags.join(", "));
  const [category, setCategory] = useState(note.category ?? "");
  const [isPinned, setIsPinned] = useState(note.isPinned);

  const editor = useEditor({
    extensions: [
      StarterKit,
      Placeholder.configure({
        placeholder: "Write with [[wikilinks]] to connect ideas…",
      }),
    ],
    content: (note.content as JSONContent | null) ?? {
      type: "doc",
      content: [{ type: "paragraph" }],
    },
    immediatelyRender: false,
    editorProps: {
      attributes: {
        class:
          "prose prose-invert max-w-none min-h-64 rounded-2xl border border-border bg-background px-4 py-3 text-sm focus:outline-none",
      },
    },
  });

  function save() {
    startTransition(async () => {
      const result = await updateKnowledgeNote(note.id, {
        title,
        folderPath,
        tags,
        category,
        isPinned,
        content: editor?.getJSON() ?? null,
      });
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success("Note saved · wikilinks synced");
      router.refresh();
    });
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="title">Title</Label>
          <Input id="title" value={title} onChange={(e) => setTitle(e.target.value)} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="folderPath">Folder</Label>
          <Input
            id="folderPath"
            value={folderPath}
            onChange={(e) => setFolderPath(e.target.value)}
            placeholder="Theology/Angels"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="category">Category</Label>
          <Input
            id="category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          />
        </div>
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="tags">Tags (comma-separated)</Label>
          <Input id="tags" value={tags} onChange={(e) => setTags(e.target.value)} />
        </div>
        <label className="flex items-center gap-2 text-sm sm:col-span-2">
          <input
            type="checkbox"
            checked={isPinned}
            onChange={(e) => setIsPinned(e.target.checked)}
          />
          Pin note
        </label>
      </div>

      <div className="space-y-1.5">
        <Label>Content</Label>
        <EditorContent editor={editor} />
        <p className="text-xs text-muted-foreground">
          Use `[[Note Title]]` to create connections. Backlinks update on save when the target note exists.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        <Button type="button" onClick={save} disabled={pending}>
          {pending ? "Saving…" : "Save note"}
        </Button>
        <Button
          type="button"
          variant="destructive"
          disabled={pending}
          onClick={() => {
            if (!window.confirm(`Delete note “${note.title}”?`)) return;
            startTransition(async () => {
              const result = await deleteKnowledgeNote(note.id);
              if (!result.ok) {
                toast.error(result.error);
                return;
              }
              toast.success("Note deleted");
              router.push("/library");
            });
          }}
        >
          Delete
        </Button>
      </div>
    </div>
  );
}
