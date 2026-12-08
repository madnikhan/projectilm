import Link from "next/link";
import { StudyChartsLazy } from "@/components/analytics/study-charts-lazy";
import { PageHeader } from "@/components/shared/page-header";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { getAnalyticsOverview } from "@/lib/analytics/queries";
import { requireUser } from "@/lib/auth";

export const metadata = { title: "Analytics" };

export default async function AnalyticsPage() {
  const user = await requireUser();
  const data = await getAnalyticsOverview(user.id);

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6">
      <PageHeader
        title="Analytics"
        description="Study hours, planned vs actual, XP, streaks, and achievements from real activity."
      />

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="shadow-none">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground">14-day study</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-semibold">{data.totals.minutes14}m</p>
          </CardContent>
        </Card>
        <Card className="shadow-none">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground">30-day study</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-semibold">{data.totals.minutes30}m</p>
          </CardContent>
        </Card>
        <Card className="shadow-none">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground">Lifetime</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-semibold">{data.totals.minutesLifetime}m</p>
          </CardContent>
        </Card>
        <Card className="shadow-none">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground">Streak</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-semibold">{data.user.currentStreak}d</p>
            <p className="text-xs text-muted-foreground">
              Longest {data.user.longestStreak}d
            </p>
          </CardContent>
        </Card>
      </div>

      <Card className="shadow-none">
        <CardHeader>
          <CardTitle className="text-base">
            Level {data.level.level} · {data.level.title}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>{data.user.totalXp} XP total</span>
            <span>
              {data.level.xpIntoLevel}/{data.level.xpForNext} to next
            </span>
          </div>
          <Progress value={data.level.percent} className="h-2" />
        </CardContent>
      </Card>

      <StudyChartsLazy
        dailyStudy={data.dailyStudy}
        plannedVsActual={data.plannedVsActual}
        subjectDistribution={data.subjectDistribution}
      />

      <div className="grid gap-4 md:grid-cols-2">
        <Card className="shadow-none">
          <CardHeader>
            <CardTitle className="text-base">Learning activity</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-muted-foreground">
            <p>{data.totals.lessonsCompleted} lessons completed (lifetime)</p>
            <p>{data.totals.reviews14} flashcard reviews (14 days)</p>
            <p>{data.totals.quizAttempts} quiz attempts saved</p>
            <Link href="/revision" className="text-primary hover:underline">
              Open Revision Centre
            </Link>
          </CardContent>
        </Card>

        <Card className="shadow-none">
          <CardHeader>
            <CardTitle className="text-base">Achievements</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {data.achievements.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Complete lessons, reviews, quizzes, or start research to unlock achievements.
              </p>
            ) : (
              data.achievements.map((row) => (
                <div
                  key={row.id}
                  className="flex items-start justify-between gap-3 rounded-xl border border-border px-3 py-2"
                >
                  <div>
                    <p className="text-sm font-medium">{row.achievement.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {row.achievement.description}
                    </p>
                  </div>
                  <Badge variant="outline" className="rounded-full text-[10px]">
                    +{row.achievement.xpReward} XP
                  </Badge>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      <Card className="shadow-none">
        <CardHeader>
          <CardTitle className="text-base">Recent XP</CardTitle>
        </CardHeader>
        <CardContent>
          {data.recentXp.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No XP yet. Completing lessons, reviews, quizzes, activities, and research milestones
              awards XP — leaving a timer running does not.
            </p>
          ) : (
            <ul className="space-y-2 text-sm">
              {data.recentXp.map((entry) => (
                <li
                  key={entry.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-border px-3 py-2"
                >
                  <span className="text-muted-foreground">
                    {entry.reason.replaceAll("_", " ")}
                    {entry.refType ? ` · ${entry.refType}` : ""}
                  </span>
                  <span className="font-medium">
                    {entry.amount > 0 ? "+" : ""}
                    {entry.amount}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
