import { TrendingUp } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type WeeklyStatsCardProps = {
  weeklyMinutes: number;
  weeklyTargetMinutes: number;
};

export function WeeklyStatsCard({
  weeklyMinutes,
  weeklyTargetMinutes,
}: WeeklyStatsCardProps) {
  const hours = (weeklyMinutes / 60).toFixed(1);
  const percent =
    weeklyTargetMinutes > 0
      ? Math.round((weeklyMinutes / weeklyTargetMinutes) * 100)
      : 0;
  const bars = [20, 35, 28, 48, 40, 55, Math.min(100, percent || 18)];

  return (
    <Card className="shadow-none">
      <CardHeader className="pb-2">
        <CardTitle className="text-base">Weekly Study</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <p className="text-2xl font-semibold tabular-nums">{hours} hrs</p>
          <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
            <TrendingUp className="size-3.5 text-success" />
            {weeklyMinutes} / {weeklyTargetMinutes} min this week
          </p>
        </div>
        <div className="flex h-16 items-end gap-1.5" aria-hidden>
          {bars.map((height, index) => (
            <div
              key={index}
              className="flex-1 rounded-t-md bg-primary/25"
              style={{ height: `${height}%` }}
            />
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
