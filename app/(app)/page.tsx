import { DashboardView } from "@/components/dashboard/dashboard-view";
import { requireUser } from "@/lib/auth";
import { getProgrammeDayInfo } from "@/lib/programme";
import { getGamificationSummary } from "@/lib/analytics/queries";
import { getActiveResearchProject } from "@/lib/research/queries";
import { countDueFlashcards } from "@/lib/revision/queries";
import { getStudyPreferences, getTodaySchedule } from "@/lib/schedule/queries";
import { getTodayStudiedMinutes, getWeekStudiedMinutes } from "@/lib/timer/queries";

export default async function HomePage() {
  const user = await requireUser();
  const prefs = await getStudyPreferences(user.id);
  const programme = getProgrammeDayInfo(
    new Date(),
    prefs.programmeStartDate,
    prefs.timezone,
  );

  const [
    studiedMinutes,
    weeklyMinutes,
    todaySchedule,
    activeResearch,
    dueRevisionCount,
    gamification,
  ] = await Promise.all([
    getTodayStudiedMinutes(user.id),
    getWeekStudiedMinutes(user.id),
    getTodaySchedule(user.id),
    getActiveResearchProject(user.id),
    countDueFlashcards(user.id),
    getGamificationSummary(user.id),
  ]);

  return (
    <DashboardView
      name={user.name ?? "Learner"}
      programme={programme}
      studiedMinutes={studiedMinutes}
      dailyTargetMinutes={prefs.dailyTargetMinutes}
      weeklyMinutes={weeklyMinutes}
      weeklyTargetMinutes={prefs.weeklyTargetMinutes}
      todaySchedule={todaySchedule}
      activeResearch={activeResearch}
      dueRevisionCount={dueRevisionCount}
      gamification={{
        level: gamification.level.level,
        title: gamification.level.title,
        totalXp: gamification.user.totalXp,
        percent: gamification.level.percent,
        currentStreak: gamification.user.currentStreak,
      }}
    />
  );
}
