import { TimerPanel } from "@/components/timer/timer-panel";
import { PageHeader } from "@/components/shared/page-header";
import { requireUser } from "@/lib/auth";
import { getStudyPreferences } from "@/lib/schedule/queries";
import {
  getActiveStudySession,
  getTodayStudiedMinutes,
  listTimerContextOptions,
} from "@/lib/timer/queries";

export const metadata = { title: "Timer" };

export default async function TimerPage() {
  const user = await requireUser();
  const [prefs, active, studiedMinutesToday, options] = await Promise.all([
    getStudyPreferences(user.id),
    getActiveStudySession(user.id),
    getTodayStudiedMinutes(user.id),
    listTimerContextOptions(user.id),
  ]);

  return (
    <div className="mx-auto w-full max-w-6xl space-y-4">
      <PageHeader
        title="Study Timer"
        description="Timestamp-accurate focus sessions. Paused time never counts."
      />
      <TimerPanel
        initialSession={
          active
            ? {
                id: active.id,
                status: active.status as "RUNNING" | "PAUSED",
                timerMode: active.timerMode,
                focusMinutes: active.focusMinutes,
                breakMinutes: active.breakMinutes,
                startedAt: active.startedAt.toISOString(),
                pausedMs: active.pausedMs,
                lastPausedAt: active.lastPausedAt?.toISOString() ?? null,
                subjectName: active.subject?.name ?? null,
                lessonName: active.lesson?.name ?? null,
                scheduleActivityTitle: active.scheduleActivity?.title ?? null,
                notes: active.notes,
              }
            : null
        }
        subjects={options.subjects}
        lessons={options.lessons.map((lesson) => ({
          ...lesson,
          module: {
            ...lesson.module,
            course: lesson.module.course,
          },
        }))}
        activities={options.activities.map((activity) => ({
          id: activity.id,
          title: activity.title,
          startsAt: activity.startsAt.toISOString(),
        }))}
        dailyTargetMinutes={prefs.dailyTargetMinutes}
        studiedMinutesToday={studiedMinutesToday}
      />
    </div>
  );
}
