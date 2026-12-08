"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import {
  deleteTimelineEvent,
  updateTimelineEvent,
} from "@/lib/actions/timeline";
import { toDateInputValue } from "@/lib/timeline/format";
import {
  datePrecisions,
  timelineCategories,
} from "@/lib/validations/timeline";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type EventEditorProps = {
  event: {
    id: string;
    title: string;
    description: string | null;
    startDate: Date | null;
    endDate: Date | null;
    datePrecision: (typeof datePrecisions)[number];
    dateConfidence: number | null;
    dateNote: string | null;
    category: (typeof timelineCategories)[number];
    periodLabel: string | null;
    location: string | null;
    relatedPeople: string[];
    relatedCivilisations: string[];
  };
};

export function EventEditor({ event }: EventEditorProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [precision, setPrecision] = useState(event.datePrecision);

  return (
    <form
      className="space-y-3"
      onSubmit={(formEvent) => {
        formEvent.preventDefault();
        const formData = new FormData(formEvent.currentTarget);
        const confidenceRaw = String(formData.get("dateConfidence") ?? "").trim();
        startTransition(async () => {
          const result = await updateTimelineEvent(event.id, {
            title: String(formData.get("title") ?? ""),
            description: String(formData.get("description") ?? ""),
            startDate: String(formData.get("startDate") ?? ""),
            endDate: String(formData.get("endDate") ?? ""),
            datePrecision: String(formData.get("datePrecision") ?? "UNKNOWN"),
            dateConfidence: confidenceRaw ? Number(confidenceRaw) : null,
            dateNote: String(formData.get("dateNote") ?? ""),
            category: String(formData.get("category") ?? event.category),
            periodLabel: String(formData.get("periodLabel") ?? ""),
            location: String(formData.get("location") ?? ""),
            relatedPeople: String(formData.get("relatedPeople") ?? ""),
            relatedCivilisations: String(formData.get("relatedCivilisations") ?? ""),
          });
          if (!result.ok) {
            toast.error(result.error);
            return;
          }
          toast.success("Event saved");
          router.refresh();
        });
      }}
    >
      <div className="space-y-1.5">
        <Label htmlFor="title">Title</Label>
        <Input id="title" name="title" defaultValue={event.title} required />
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="category">Category</Label>
          <select
            id="category"
            name="category"
            defaultValue={event.category}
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
          <Label htmlFor="startDate">Start date</Label>
          <Input
            id="startDate"
            name="startDate"
            type="date"
            defaultValue={toDateInputValue(event.startDate)}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="endDate">End date</Label>
          <Input
            id="endDate"
            name="endDate"
            type="date"
            defaultValue={toDateInputValue(event.endDate)}
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="dateNote">Dating note</Label>
        <Input id="dateNote" name="dateNote" defaultValue={event.dateNote ?? ""} />
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="periodLabel">Period</Label>
          <Input
            id="periodLabel"
            name="periodLabel"
            defaultValue={event.periodLabel ?? ""}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="location">Location</Label>
          <Input id="location" name="location" defaultValue={event.location ?? ""} />
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="relatedCivilisations">Civilisations</Label>
          <Input
            id="relatedCivilisations"
            name="relatedCivilisations"
            defaultValue={event.relatedCivilisations.join(", ")}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="relatedPeople">People</Label>
          <Input
            id="relatedPeople"
            name="relatedPeople"
            defaultValue={event.relatedPeople.join(", ")}
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="dateConfidence">Confidence 0–100</Label>
        <Input
          id="dateConfidence"
          name="dateConfidence"
          type="number"
          min={0}
          max={100}
          defaultValue={event.dateConfidence ?? ""}
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="description">Description</Label>
        <textarea
          id="description"
          name="description"
          defaultValue={event.description ?? ""}
          className="min-h-28 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm"
        />
      </div>

      <div className="flex flex-wrap gap-2">
        <Button type="submit" disabled={pending}>
          {pending ? "Saving…" : "Save event"}
        </Button>
        <Button
          type="button"
          variant="destructive"
          disabled={pending}
          onClick={() => {
            if (!window.confirm(`Delete event “${event.title}”?`)) return;
            startTransition(async () => {
              const result = await deleteTimelineEvent(event.id);
              if (!result.ok) {
                toast.error(result.error);
                return;
              }
              toast.success("Event deleted");
              router.push("/timeline");
            });
          }}
        >
          Delete
        </Button>
      </div>
    </form>
  );
}
