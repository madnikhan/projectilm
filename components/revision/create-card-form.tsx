"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { createFlashcard } from "@/lib/actions/revision";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function CreateCardForm({ defaultDeck = "" }: { defaultDeck?: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();

  if (!open) {
    return (
      <Button type="button" onClick={() => setOpen(true)}>
        New card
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
          const result = await createFlashcard({
            front: String(formData.get("front") ?? ""),
            back: String(formData.get("back") ?? ""),
            deck: String(formData.get("deck") ?? ""),
            tags: String(formData.get("tags") ?? ""),
          });
          if (!result.ok) {
            toast.error(result.error);
            return;
          }
          toast.success("Flashcard created");
          setOpen(false);
          router.refresh();
        });
      }}
    >
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium">New flashcard</p>
        <Button type="button" variant="ghost" size="sm" onClick={() => setOpen(false)}>
          Cancel
        </Button>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="front">Front</Label>
        <textarea
          id="front"
          name="front"
          required
          className="min-h-20 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm"
          placeholder="Question or prompt"
        />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="back">Back</Label>
        <textarea
          id="back"
          name="back"
          required
          className="min-h-24 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm"
          placeholder="Answer"
        />
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="deck">Deck</Label>
          <Input id="deck" name="deck" defaultValue={defaultDeck} placeholder="Arabic vocab" />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="tags">Tags</Label>
          <Input id="tags" name="tags" placeholder="quran, verbs" />
        </div>
      </div>
      <Button type="submit" disabled={pending}>
        {pending ? "Creating…" : "Create card"}
      </Button>
    </form>
  );
}
