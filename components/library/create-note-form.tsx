"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { createKnowledgeNote } from "@/lib/actions/library";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function CreateNoteForm() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();

  if (!open) {
    return (
      <Button type="button" onClick={() => setOpen(true)}>
        New note
      </Button>
    );
  }

  return (
    <form
      className="space-y-3 rounded-2xl border border-border bg-card p-4"
      onSubmit={(event) => {
        event.preventDefault();
        const formData = new FormData(event.currentTarget);
        startTransition(async () => {
          const result = await createKnowledgeNote({
            title: String(formData.get("title") ?? ""),
            folderPath: String(formData.get("folderPath") ?? ""),
            tags: String(formData.get("tags") ?? ""),
            category: String(formData.get("category") ?? ""),
            content: {
              type: "doc",
              content: [
                {
                  type: "paragraph",
                  content: [{ type: "text", text: "" }],
                },
              ],
            },
          });
          if (!result.ok) {
            toast.error(result.error);
            return;
          }
          toast.success("Note created");
          setOpen(false);
          router.push(`/library/${result.data.id}`);
        });
      }}
    >
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium">New knowledge note</p>
        <Button type="button" variant="ghost" size="sm" onClick={() => setOpen(false)}>
          Cancel
        </Button>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="title">Title</Label>
        <Input id="title" name="title" required placeholder="Adam (AS)" />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="folderPath">Folder</Label>
        <Input id="folderPath" name="folderPath" placeholder="Prophets" />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="tags">Tags</Label>
        <Input id="tags" name="tags" placeholder="quran, creation" />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="category">Category</Label>
        <Input id="category" name="category" />
      </div>
      <Button type="submit" disabled={pending}>
        {pending ? "Creating…" : "Create note"}
      </Button>
    </form>
  );
}
