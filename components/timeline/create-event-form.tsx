"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { createTimelineEvent } from "@/lib/actions/timeline";
import {
  datePrecisions,
  timelineCategories,
} from "@/lib/validations/timeline";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function CreateEventForm() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  const [precision, setPrecision] = useState<(typeof datePrecisions)[number]>("UNKNOWN");

  if (!open) {
    return (
      <Button type="button" onClick={() => setOpen(true)}>
        New event
      </Button>
    );
  }

  return (
    <form
      className="space-y-3 rounded-2xl border border-border bg-card p-4"
      onSubmit={(event) => {
        event.preventDefault();
        const formData = new FormData(event.currentTarget);
        const confidenceRaw = String(formData.get("dateConfidence") ?? "").trim();
        startTransition(async () => {
          const result = await createTimelineEvent({
            title: String(formData.get("title") ?? ""),
            description: String(formData.get("description") ?? ""),
            startDate: String(formData.get("startDate") ?? ""),
            endDate: String(formData.get("endDate") ?? ""),
            datePrecision: String(formData.get("datePrecision") ?? "UNKNOWN"),
            dateConfidence: confidenceRaw ? Number(confidenceRaw) : null,
            dateNote: String(formData.get("dateNote") ?? ""),
            category: String(formData.get("category") ?? "WORLD_HISTORY"),
            periodLabel: String(formData.get("periodLabel") ?? ""),
            location: String(formData.get("location") ?? ""),
            relatedPeople: String(formData.get("relatedPeople") ?? ""),
            relatedCivilisations: String(formData.get("relatedCivilisations") ?? ""),
          });
          if (!result.ok) {
            toast.error(result.error);
            return;
          }
          toast.success("Timeline event created");
          setOpen(false);
          router.push(`/timeline/${result.data.id}`);
        });
      }}
    >
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium">New timeline event</p>
        <Button type="button" variant="ghost" size="sm" onClick={() => setOpen(false)}>
          Cancel
        </Button>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="title">Title</Label>
        <Input id="title" name="title" required placeholder="Hijra to Medina" />
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="category">Category</Label>
          <select
            id="category"
            name="category"
            defaultValue="ISLAMIC_HISTORY"
            className="h-9 w-full rounded-xl border border-input bg-background px-3 text-sm"
          >
            {timelineCategories.map((value) => (
              <option key={value} value={value}>
                {value.replaceAll("_", " ")}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="datePrecision">Date precision</Label>
          <select
            id="datePrecision"
            name="datePrecision"
            value={precision}
            onChange={(e) =>
              setPrecision(e.target.value as (typeof datePrecisions)[number])
            }
            className="h-9 w-full rounded-xl border border-input bg-background px-3 text-sm"
          >
            {datePrecisions.map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="startDate">
            Start date {precision === "UNKNOWN" ? "(optional)" : ""}
          </Label>
          <Input id="startDate" name="startDate" type="date" />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="endDate">End date (optional)</Label>
          <Input id="endDate" name="endDate" type="date" />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="dateNote">Dating note</Label>
        <Input
          id="dateNote"
          name="dateNote"
          placeholder="Leave blank rather than invent contested dates"
        />
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="periodLabel">Period</Label>
          <Input id="periodLabel" name="periodLabel" placeholder="Early Meccan" />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="location">Location</Label>
          <Input id="location" name="location" />
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="relatedCivilisations">Civilisations (comma-separated)</Label>
          <Input id="relatedCivilisations" name="relatedCivilisations" />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="relatedPeople">People (comma-separated)</Label>
          <Input id="relatedPeople" name="relatedPeople" />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="dateConfidence">Confidence 0–100 (optional)</Label>
        <Input id="dateConfidence" name="dateConfidence" type="number" min={0} max={100} />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="description">Description</Label>
        <textarea
          id="description"
          name="description"
          className="min-h-24 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm"
        />
      </div>

      <p className="text-xs text-muted-foreground">
        Use UNKNOWN precision when prophetic or contested chronology should not invent a date.
      </p>

      <Button type="submit" disabled={pending}>
        {pending ? "Creating…" : "Create event"}
      </Button>
    </form>
  );
}
