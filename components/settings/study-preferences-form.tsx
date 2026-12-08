"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { updateStudyPreferences } from "@/lib/actions/schedule";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type StudyPreferencesFormProps = {
  initial: {
    dailyTargetMinutes: number;
    weeklyTargetMinutes: number;
    timezone: string;
    programmeStartDate: string;
    restDayOfWeek: number;
  };
};

export function StudyPreferencesForm({ initial }: StudyPreferencesFormProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [form, setForm] = useState(initial);

  return (
    <form
      className="grid gap-4 sm:grid-cols-2"
      onSubmit={(event) => {
        event.preventDefault();
        startTransition(async () => {
          const result = await updateStudyPreferences(form);
          if (!result.ok) {
            toast.error(result.error);
            return;
          }
          toast.success("Study preferences saved");
          router.refresh();
        });
      }}
    >
      <div className="space-y-1.5">
        <Label htmlFor="timezone">Timezone</Label>
        <Input
          id="timezone"
          value={form.timezone}
          onChange={(e) => setForm((prev) => ({ ...prev, timezone: e.target.value }))}
        />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="programmeStartDate">Programme start</Label>
        <Input
          id="programmeStartDate"
          type="date"
          value={form.programmeStartDate}
          onChange={(e) =>
            setForm((prev) => ({ ...prev, programmeStartDate: e.target.value }))
          }
        />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="dailyTargetMinutes">Daily target (minutes)</Label>
        <Input
          id="dailyTargetMinutes"
          type="number"
          min={15}
          value={form.dailyTargetMinutes}
          onChange={(e) =>
            setForm((prev) => ({
              ...prev,
              dailyTargetMinutes: Number(e.target.value),
            }))
          }
        />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="weeklyTargetMinutes">Weekly target (minutes)</Label>
        <Input
          id="weeklyTargetMinutes"
          type="number"
          min={60}
          value={form.weeklyTargetMinutes}
          onChange={(e) =>
            setForm((prev) => ({
              ...prev,
              weeklyTargetMinutes: Number(e.target.value),
            }))
          }
        />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="restDayOfWeek">Rest day (0=Sun … 6=Sat)</Label>
        <Input
          id="restDayOfWeek"
          type="number"
          min={0}
          max={6}
          value={form.restDayOfWeek}
          onChange={(e) =>
            setForm((prev) => ({
              ...prev,
              restDayOfWeek: Number(e.target.value),
            }))
          }
        />
      </div>
      <div className="flex items-end">
        <Button type="submit" disabled={pending}>
          {pending ? "Saving…" : "Save preferences"}
        </Button>
      </div>
    </form>
  );
}
