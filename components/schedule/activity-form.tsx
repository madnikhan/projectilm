"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import {
  createScheduleActivity,
  deleteScheduleActivity,
  updateScheduleActivity,
} from "@/lib/actions/schedule";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type SubjectOption = { id: string; name: string };

type ActivityFormProps = {
  subjects: SubjectOption[];
  timezone: string;
  initial?: {
    id: string;
    title: string;
    description?: string | null;
    subjectId?: string | null;
    startsAt: string;
    endsAt: string;
    plannedMinutes: number;
    status: string;
    isRecurring: boolean;
    recurrenceFrequency?: "DAILY" | "WEEKLY" | null;
    recurrenceDaysOfWeek?: number[];
    recurrenceUntil?: string | null;
  };
  onDone?: () => void;
};

function toLocalInputValue(iso: string) {
  const date = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function fromLocalInputValue(value: string) {
  return new Date(value).toISOString();
}

export function ActivityForm({
  subjects,
  timezone,
  initial,
  onDone,
}: ActivityFormProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const defaultStart = new Date();
  defaultStart.setMinutes(0, 0, 0);
  const defaultEnd = new Date(defaultStart.getTime() + 60 * 60_000);

  const [title, setTitle] = useState(initial?.title ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [subjectId, setSubjectId] = useState(initial?.subjectId ?? "");
  const [startsAt, setStartsAt] = useState(
    toLocalInputValue(initial?.startsAt ?? defaultStart.toISOString()),
  );
  const [endsAt, setEndsAt] = useState(
    toLocalInputValue(initial?.endsAt ?? defaultEnd.toISOString()),
  );
  const [status, setStatus] = useState(initial?.status ?? "PENDING");
  const [isRecurring, setIsRecurring] = useState(initial?.isRecurring ?? false);
  const [frequency, setFrequency] = useState<"DAILY" | "WEEKLY">(
    initial?.recurrenceFrequency ?? "WEEKLY",
  );
  const [days, setDays] = useState<number[]>(
    initial?.recurrenceDaysOfWeek ?? [defaultStart.getDay()],
  );

  function plannedMinutes() {
    const ms = new Date(endsAt).getTime() - new Date(startsAt).getTime();
    return Math.max(1, Math.round(ms / 60_000));
  }

  function toggleDay(day: number) {
    setDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day].sort(),
    );
  }

  function save() {
    startTransition(async () => {
      const payload = {
        title,
        description,
        subjectId: subjectId || null,
        startsAt: fromLocalInputValue(startsAt),
        endsAt: fromLocalInputValue(endsAt),
        plannedMinutes: plannedMinutes(),
        status,
        isRecurring,
        recurrenceFrequency: isRecurring ? frequency : null,
        recurrenceDaysOfWeek: isRecurring && frequency === "WEEKLY" ? days : undefined,
        timezone,
      };

      const result = initial
        ? await updateScheduleActivity(initial.id, payload)
        : await createScheduleActivity(payload);

      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success(initial ? "Activity updated" : "Activity created");
      router.refresh();
      onDone?.();
    });
  }

  function remove() {
    if (!initial) return;
    if (!window.confirm(`Delete “${initial.title}”?`)) return;
    startTransition(async () => {
      const result = await deleteScheduleActivity(initial.id);
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success("Activity deleted");
      router.refresh();
      onDone?.();
    });
  }

  return (
    <div className="space-y-3">
      <div className="space-y-1.5">
        <Label htmlFor="title">Title</Label>
        <Input id="title" value={title} onChange={(e) => setTitle(e.target.value)} required />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="description">Description</Label>
        <textarea
          id="description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="min-h-20 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        />
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="startsAt">Starts</Label>
          <Input
            id="startsAt"
            type="datetime-local"
            value={startsAt}
            onChange={(e) => setStartsAt(e.target.value)}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="endsAt">Ends</Label>
          <Input
            id="endsAt"
            type="datetime-local"
            value={endsAt}
            onChange={(e) => setEndsAt(e.target.value)}
          />
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="subject">Subject</Label>
          <select
            id="subject"
            value={subjectId}
            onChange={(e) => setSubjectId(e.target.value)}
            className="h-9 w-full rounded-xl border border-input bg-background px-3 text-sm"
          >
            <option value="">None</option>
            {subjects.map((subject) => (
              <option key={subject.id} value={subject.id}>
                {subject.name}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="status">Status</Label>
          <select
            id="status"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="h-9 w-full rounded-xl border border-input bg-background px-3 text-sm"
          >
            {["PENDING", "COMPLETED", "MISSED", "RESCHEDULED", "CANCELLED"].map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
        </div>
      </div>

      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={isRecurring}
          onChange={(e) => setIsRecurring(e.target.checked)}
        />
        Recurring activity
      </label>

      {isRecurring ? (
        <div className="space-y-3 rounded-2xl border border-border p-3">
          <div className="space-y-1.5">
            <Label htmlFor="frequency">Frequency</Label>
            <select
              id="frequency"
              value={frequency}
              onChange={(e) => setFrequency(e.target.value as "DAILY" | "WEEKLY")}
              className="h-9 w-full rounded-xl border border-input bg-background px-3 text-sm"
            >
              <option value="DAILY">Daily</option>
              <option value="WEEKLY">Weekly</option>
            </select>
          </div>
          {frequency === "WEEKLY" ? (
            <div className="flex flex-wrap gap-2">
              {["S", "M", "T", "W", "T", "F", "S"].map((label, day) => (
                <button
                  key={`${label}-${day}`}
                  type="button"
                  onClick={() => toggleDay(day)}
                  className={`size-8 rounded-full text-xs font-medium ${
                    days.includes(day)
                      ? "bg-primary text-primary-foreground"
                      : "border border-border text-muted-foreground"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          ) : null}
        </div>
      ) : null}

      <p className="text-xs text-muted-foreground">
        Planned duration: {plannedMinutes()} minutes · Timezone {timezone}
      </p>

      <div className="flex flex-wrap gap-2">
        <Button type="button" onClick={save} disabled={pending || !title.trim()}>
          {pending ? "Saving…" : initial ? "Save changes" : "Create activity"}
        </Button>
        {initial ? (
          <Button type="button" variant="destructive" onClick={remove} disabled={pending}>
            Delete
          </Button>
        ) : null}
      </div>
    </div>
  );
}
