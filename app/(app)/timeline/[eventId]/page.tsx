import Link from "next/link";
import { notFound } from "next/navigation";
import { EventEditor } from "@/components/timeline/event-editor";
import { PageHeader } from "@/components/shared/page-header";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requireUser } from "@/lib/auth";
import { formatTimelineDate } from "@/lib/timeline/format";
import { getTimelineEvent } from "@/lib/timeline/queries";

type PageProps = {
  params: Promise<{ eventId: string }>;
};

export async function generateMetadata({ params }: PageProps) {
  const { eventId } = await params;
  return { title: `Timeline · ${eventId.slice(0, 8)}` };
}

export default async function TimelineEventPage({ params }: PageProps) {
  const user = await requireUser();
  const { eventId } = await params;
  const event = await getTimelineEvent(user.id, eventId);
  if (!event) notFound();

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6">
      <PageHeader
        title={event.title}
        description={formatTimelineDate(
          event.startDate,
          event.datePrecision,
          event.endDate,
        )}
        actions={
          <Link href="/timeline" className="text-sm text-muted-foreground hover:text-foreground">
            ← Timeline
          </Link>
        }
      />

      <div className="flex flex-wrap gap-2">
        <Badge variant="outline" className="rounded-full">
          {event.datePrecision}
        </Badge>
        <Badge variant="secondary" className="rounded-full">
          {event.category.replaceAll("_", " ")}
        </Badge>
        {event.dateConfidence != null ? (
          <Badge variant="outline" className="rounded-full">
            Confidence {event.dateConfidence}%
          </Badge>
        ) : null}
      </div>

      <Card className="shadow-none">
        <CardHeader>
          <CardTitle className="text-base">Edit event</CardTitle>
        </CardHeader>
        <CardContent>
          <EventEditor event={event} />
        </CardContent>
      </Card>
    </div>
  );
}
