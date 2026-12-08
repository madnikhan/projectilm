import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { CalendarEventDTO } from "@/lib/schedule/queries";
import { cn } from "@/lib/utils";

const statusStyles = {
  COMPLETED: "border-success/30 bg-success/10 text-success",
  PENDING: "border-border bg-muted text-muted-foreground",
  MISSED: "border-destructive/30 bg-destructive/10 text-destructive",
  RESCHEDULED: "border-primary/30 bg-primary/10 text-primary",
  CANCELLED: "border-border bg-muted text-muted-foreground",
  IN_PROGRESS: "border-primary/30 bg-primary/10 text-primary",
} as const;

function formatTimeRange(startIso: string, endIso: string) {
  const start = new Date(startIso);
  const end = new Date(endIso);
  const fmt = new Intl.DateTimeFormat(undefined, {
    hour: "2-digit",
    minute: "2-digit",
  });
  return `${fmt.format(start)} – ${fmt.format(end)}`;
}

type ScheduleTimelineProps = {
  items: CalendarEventDTO[];
};

export function ScheduleTimeline({ items }: ScheduleTimelineProps) {
  return (
    <Card className="shadow-none">
      <CardHeader className="flex flex-row items-center justify-between space-y-0">
        <CardTitle className="text-base">Today&apos;s Schedule</CardTitle>
        <Link href="/schedule" className="text-sm font-medium text-primary hover:underline">
          Open schedule
        </Link>
      </CardHeader>
      <CardContent className="space-y-3">
        {items.length === 0 ? (
          <p className="rounded-xl border border-dashed border-border bg-background/60 px-3 py-4 text-sm text-muted-foreground">
            No activities scheduled for today.{" "}
            <Link href="/schedule" className="text-primary hover:underline">
              Add one
            </Link>
            .
          </p>
        ) : (
          <ul className="space-y-2.5">
            {items.map((item) => (
              <li
                key={item.id}
                className={cn(
                  "flex items-center justify-between gap-3 rounded-2xl border px-3.5 py-3",
                  item.status === "COMPLETED"
                    ? "border-success/30 bg-success/5"
                    : "border-border bg-background/40",
                )}
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{item.title}</p>
                  <p className="text-xs text-muted-foreground">
                    {formatTimeRange(item.start, item.end)}
                    {item.subjectName ? ` · ${item.subjectName}` : ""}
                  </p>
                </div>
                <Badge
                  variant="outline"
                  className={cn(
                    "shrink-0 rounded-full",
                    statusStyles[item.status as keyof typeof statusStyles] ??
                      statusStyles.PENDING,
                  )}
                >
                  {item.status}
                </Badge>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
