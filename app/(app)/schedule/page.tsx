import { addDays, endOfDay, startOfDay } from "@/lib/services/schedule";
import { ScheduleCalendarLazy } from "@/components/schedule/schedule-calendar-lazy";
import { PageHeader } from "@/components/shared/page-header";
import { requireUser } from "@/lib/auth";
import {
  getStudyPreferences,
  listActivitiesInRange,
  listSubjectOptions,
} from "@/lib/schedule/queries";

export const metadata = { title: "Schedule" };

export default async function SchedulePage() {
  const user = await requireUser();
  const prefs = await getStudyPreferences(user.id);
  const rangeStart = startOfDay(addDays(new Date(), -7));
  const rangeEnd = endOfDay(addDays(new Date(), 37));
  const [events, subjects] = await Promise.all([
    listActivitiesInRange(user.id, rangeStart, rangeEnd),
    listSubjectOptions(user.id),
  ]);

  return (
    <div className="mx-auto w-full max-w-6xl space-y-4">
      <PageHeader
        title="Schedule"
        description="Plan study blocks, drag to reschedule, and track planned versus actual time."
      />
      <ScheduleCalendarLazy
        initialEvents={events}
        subjects={subjects}
        timezone={prefs.timezone}
      />
    </div>
  );
}
