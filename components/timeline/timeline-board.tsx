import Link from "next/link";
import type { DatePrecision, TimelineCategory } from "@prisma/client";
import { formatTimelineDate } from "@/lib/timeline/format";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export type TimelineEventItem = {
  id: string;
  title: string;
  description: string | null;
  startDate: Date | null;
  endDate: Date | null;
  datePrecision: DatePrecision;
  dateNote: string | null;
  category: TimelineCategory;
  periodLabel: string | null;
  location: string | null;
  relatedCivilisations: string[];
};

type TimelineBoardProps = {
  events: TimelineEventItem[];
};

function PrecisionBadge({ precision }: { precision: DatePrecision }) {
  return (
    <Badge variant="outline" className="rounded-full text-[10px]">
      {precision}
    </Badge>
  );
}

export function TimelineBoard({ events }: TimelineBoardProps) {
  const dated = events.filter(
    (event) => event.startDate && event.datePrecision !== "UNKNOWN",
  );
  const undated = events.filter(
    (event) => !event.startDate || event.datePrecision === "UNKNOWN",
  );

  if (events.length === 0) {
    return null;
  }

  return (
    <div className="space-y-8">
      {dated.length > 0 ? (
        <section className="space-y-4">
          <h2 className="text-sm font-medium uppercase tracking-wide text-muted-foreground">
            Dated events
          </h2>
          <div className="relative space-y-4 border-l border-border pl-5 md:pl-6">
            {dated.map((event) => (
              <Link key={event.id} href={`/timeline/${event.id}`} className="group block">
                <div className="absolute -left-[5px] mt-2 size-2.5 rounded-full bg-primary md:-left-[5px]" />
                <Card className="shadow-none transition-colors group-hover:border-primary/40">
                  <CardHeader className="space-y-2 pb-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-xs font-medium text-primary">
                        {formatTimelineDate(
                          event.startDate,
                          event.datePrecision,
                          event.endDate,
                        )}
                      </p>
                      <PrecisionBadge precision={event.datePrecision} />
                      <Badge variant="secondary" className="rounded-full text-[10px]">
                        {event.category.replaceAll("_", " ")}
                      </Badge>
                    </div>
                    <CardTitle className="text-base">{event.title}</CardTitle>
                    <CardDescription>
                      {[event.periodLabel, event.location, ...event.relatedCivilisations]
                        .filter(Boolean)
                        .join(" · ") || "No period metadata"}
                    </CardDescription>
                  </CardHeader>
                  {event.description || event.dateNote ? (
                    <CardContent className="space-y-1">
                      {event.description ? (
                        <p className="line-clamp-2 text-sm text-muted-foreground">
                          {event.description}
                        </p>
                      ) : null}
                      {event.dateNote ? (
                        <p className="text-xs text-muted-foreground">Note: {event.dateNote}</p>
                      ) : null}
                    </CardContent>
                  ) : null}
                </Card>
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      {undated.length > 0 ? (
        <section className="space-y-4">
          <h2 className="text-sm font-medium uppercase tracking-wide text-muted-foreground">
            Undated / unknown
          </h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {undated.map((event) => (
              <Link key={event.id} href={`/timeline/${event.id}`} className="group">
                <Card className="h-full border-dashed shadow-none transition-colors group-hover:border-primary/40">
                  <CardHeader className="space-y-2">
                    <div className="flex flex-wrap gap-2">
                      <PrecisionBadge precision={event.datePrecision} />
                      <Badge variant="secondary" className="rounded-full text-[10px]">
                        {event.category.replaceAll("_", " ")}
                      </Badge>
                    </div>
                    <CardTitle className="text-base">{event.title}</CardTitle>
                    <CardDescription>
                      {formatTimelineDate(event.startDate, event.datePrecision, event.endDate)}
                      {event.dateNote ? ` · ${event.dateNote}` : ""}
                    </CardDescription>
                  </CardHeader>
                </Card>
              </Link>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
