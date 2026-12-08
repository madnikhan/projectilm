import Link from "next/link";
import { CheckCircle2, Clock3 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type DailyProgressCardProps = {
  studiedMinutes: number;
  dailyTargetMinutes: number;
  completedTasks: number;
  totalTasks: number;
};

function ProgressRing({ value }: { value: number }) {
  const clamped = Math.max(0, Math.min(100, value));
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div className="relative size-24 shrink-0">
      <svg className="size-24 -rotate-90" viewBox="0 0 100 100" aria-hidden>
        <circle
          cx="50"
          cy="50"
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth="8"
          className="text-border"
        />
        <circle
          cx="50"
          cy="50"
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="text-success transition-[stroke-dashoffset] duration-700 ease-out"
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="text-lg font-semibold tabular-nums">{clamped}%</span>
      </div>
    </div>
  );
}

export function DailyProgressCard({
  studiedMinutes,
  dailyTargetMinutes,
  completedTasks,
  totalTasks,
}: DailyProgressCardProps) {
  const percent =
    dailyTargetMinutes > 0
      ? Math.round((studiedMinutes / dailyTargetMinutes) * 100)
      : 0;

  return (
    <Card className="shadow-none">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-base">Daily Progress</CardTitle>
        <Link href="/analytics" className="text-sm font-medium text-primary hover:underline">
          View Details →
        </Link>
      </CardHeader>
      <CardContent className="flex items-center gap-5 pt-2">
        <ProgressRing value={Number.isFinite(percent) ? percent : 0} />
        <div className="space-y-3 text-sm">
          <div className="flex items-center gap-2 text-muted-foreground">
            <Clock3 className="size-4 text-primary" />
            <span>
              <span className="font-medium text-foreground">{studiedMinutes}</span>
              {" / "}
              {dailyTargetMinutes} min studied
            </span>
          </div>
          <div className="flex items-center gap-2 text-muted-foreground">
            <CheckCircle2 className="size-4 text-success" />
            <span>
              <span className="font-medium text-foreground">{completedTasks}</span>
              {" / "}
              {totalTasks} tasks
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
