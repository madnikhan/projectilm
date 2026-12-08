"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { createResearchProject } from "@/lib/actions/research";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function CreateProjectForm() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();

  if (!open) {
    return (
      <Button type="button" onClick={() => setOpen(true)}>
        New project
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
          const result = await createResearchProject({
            title: String(formData.get("title") ?? ""),
            mainQuestion: String(formData.get("mainQuestion") ?? ""),
            objectives: String(formData.get("objectives") ?? ""),
            methodology: String(formData.get("methodology") ?? ""),
            status: "IDEA",
          });
          if (!result.ok) {
            toast.error(result.error);
            return;
          }
          toast.success("Research project created");
          setOpen(false);
          router.push(`/research/${result.data.id}`);
        });
      }}
    >
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium">New research project</p>
        <Button type="button" variant="ghost" size="sm" onClick={() => setOpen(false)}>
          Cancel
        </Button>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="title">Title</Label>
        <Input id="title" name="title" required placeholder="The Creation of Adam (AS)" />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="mainQuestion">Main research question</Label>
        <textarea
          id="mainQuestion"
          name="mainQuestion"
          required
          className="min-h-20 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm"
        />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="objectives">Objectives</Label>
        <textarea
          id="objectives"
          name="objectives"
          className="min-h-16 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm"
        />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="methodology">Methodology</Label>
        <textarea
          id="methodology"
          name="methodology"
          className="min-h-16 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm"
        />
      </div>
      <Button type="submit" disabled={pending}>
        {pending ? "Creating…" : "Create project"}
      </Button>
    </form>
  );
}
