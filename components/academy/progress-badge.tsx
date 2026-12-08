import { Badge } from "@/components/ui/badge";
import type { ProgressCounts } from "@/lib/services/progress";
import { cn } from "@/lib/utils";

export function ProgressBadge({
  progress,
  className,
}: {
  progress: ProgressCounts;
  className?: string;
}) {
  return (
    <Badge
      variant="outline"
      className={cn("rounded-full tabular-nums", className)}
      title={`${progress.completed}/${progress.total} lessons completed`}
    >
      {progress.percent}%
    </Badge>
  );
}
