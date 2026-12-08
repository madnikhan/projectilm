import { ActiveResearchCard } from "@/components/dashboard/active-research-card";
import { ContinueStudyingButton } from "@/components/dashboard/continue-studying-button";
import { DailyProgressCard } from "@/components/dashboard/daily-progress-card";
import { GreetingHeader } from "@/components/dashboard/greeting-header";
import { LevelCard } from "@/components/dashboard/level-card";
import { QuickActions } from "@/components/dashboard/quick-actions";
import { RevisionReminders } from "@/components/dashboard/revision-reminders";
import { ScheduleTimeline } from "@/components/dashboard/schedule-timeline";
import { WeeklyStatsCard } from "@/components/dashboard/weekly-stats-card";
import type { ProgrammeDayInfo } from "@/lib/programme";
import type { CalendarEventDTO } from "@/lib/schedule/queries";

type DashboardViewProps = {
  name: string;
  programme: ProgrammeDayInfo;
  studiedMinutes: number;
  dailyTargetMinutes: number;
  weeklyMinutes: number;
  weeklyTargetMinutes: number;
  todaySchedule: CalendarEventDTO[];
  activeResearch: {
    id: string;
    title: string;
    mainQuestion: string;
    status: string;
  } | null;
  dueRevisionCount: number;
  gamification: {
    level: number;
    title: string;
    totalXp: number;
    percent: number;
    currentStreak: number;
  };
};

export function DashboardView({
  name,
  programme,
  studiedMinutes,
  dailyTargetMinutes,
  weeklyMinutes,
  weeklyTargetMinutes,
  todaySchedule,
  activeResearch,
  dueRevisionCount,
  gamification,
}: DashboardViewProps) {
  const completedTasks = todaySchedule.filter((item) => item.status === "COMPLETED").length;

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-4 md:gap-5">
      <GreetingHeader name={name} programme={programme} />
      <DailyProgressCard
        studiedMinutes={studiedMinutes}
        dailyTargetMinutes={dailyTargetMinutes}
        completedTasks={completedTasks}
        totalTasks={todaySchedule.length}
      />
      <ScheduleTimeline items={todaySchedule} />
      <ContinueStudyingButton />
      <div className="grid gap-4 md:grid-cols-2">
        <WeeklyStatsCard
          weeklyMinutes={weeklyMinutes}
          weeklyTargetMinutes={weeklyTargetMinutes}
        />
        <LevelCard {...gamification} />
      </div>
      <ActiveResearchCard project={activeResearch} />
      <RevisionReminders dueCount={dueRevisionCount} />
      <QuickActions />
    </div>
  );
}
