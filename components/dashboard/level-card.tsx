import Link from "next/link";
import { Medal } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

type LevelCardProps = {
  level: number;
  title: string;
  totalXp: number;
  percent: number;
  currentStreak: number;
};

export function LevelCard({
  level,
  title,
  totalXp,
  percent,
  currentStreak,
}: LevelCardProps) {
  return (
    <Card className="shadow-none">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-base">Current Level</CardTitle>
        <Link href="/analytics" className="text-sm font-medium text-primary hover:underline">
          Analytics
        </Link>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center gap-3">
          <div className="flex size-12 items-center justify-center rounded-full border border-primary/30 bg-primary/10 text-primary">
            <Medal className="size-5" />
          </div>
          <div>
            <p className="font-medium">
              Level {level} · {title}
            </p>
            <p className="text-xs text-muted-foreground">
              {totalXp} XP · {currentStreak} day streak
            </p>
          </div>
        </div>
        <div className="space-y-2">
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>Progress</span>
            <span>{percent}%</span>
          </div>
          <Progress value={percent} className="h-2" />
        </div>
      </CardContent>
    </Card>
  );
}
