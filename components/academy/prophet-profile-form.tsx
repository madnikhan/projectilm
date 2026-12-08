"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { updateProphetProfile } from "@/lib/actions/academy";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type ProphetProfileFormProps = {
  id: string;
  initial: {
    name: string;
    quranicReferences?: string | null;
    hadithReferences?: string | null;
    tafsirReferences?: string | null;
    historicalContext?: string | null;
    researchQuestions?: string | null;
    notes?: string | null;
    relatedLocations: string[];
    relatedCivilisations: string[];
  };
};

export function ProphetProfileForm({ id, initial }: ProphetProfileFormProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [form, setForm] = useState({
    name: initial.name,
    quranicReferences: initial.quranicReferences ?? "",
    hadithReferences: initial.hadithReferences ?? "",
    tafsirReferences: initial.tafsirReferences ?? "",
    historicalContext: initial.historicalContext ?? "",
    researchQuestions: initial.researchQuestions ?? "",
    notes: initial.notes ?? "",
    relatedLocations: initial.relatedLocations.join(", "),
    relatedCivilisations: initial.relatedCivilisations.join(", "),
  });

  function update(field: keyof typeof form, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  return (
    <form
      className="space-y-4"
      onSubmit={(event) => {
        event.preventDefault();
        startTransition(async () => {
          const result = await updateProphetProfile(id, form);
          if (!result.ok) {
            toast.error(result.error);
            return;
          }
          toast.success("Prophet profile saved");
          router.refresh();
        });
      }}
    >
      <p className="rounded-xl border border-dashed border-border bg-background/60 px-3 py-2 text-xs text-muted-foreground">
        Enter only verified references you have checked. Leave dating blank when uncertain —
        the platform must not invent historical dates.
      </p>

      {(
        [
          ["name", "Name", "text"],
          ["quranicReferences", "Quranic references", "textarea"],
          ["hadithReferences", "Hadith references", "textarea"],
          ["tafsirReferences", "Tafsir references", "textarea"],
          ["historicalContext", "Historical context", "textarea"],
          ["relatedLocations", "Related locations (comma-separated)", "text"],
          ["relatedCivilisations", "Related civilisations (comma-separated)", "text"],
          ["researchQuestions", "Research questions", "textarea"],
          ["notes", "Notes", "textarea"],
        ] as const
      ).map(([field, label, type]) => (
        <div key={field} className="space-y-1.5">
          <Label htmlFor={field}>{label}</Label>
          {type === "textarea" ? (
            <textarea
              id={field}
              value={form[field]}
              onChange={(e) => update(field, e.target.value)}
              className="min-h-24 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
            />
          ) : (
            <Input
              id={field}
              value={form[field]}
              onChange={(e) => update(field, e.target.value)}
            />
          )}
        </div>
      ))}

      <Button type="submit" disabled={pending}>
        {pending ? "Saving…" : "Save profile"}
      </Button>
    </form>
  );
}
