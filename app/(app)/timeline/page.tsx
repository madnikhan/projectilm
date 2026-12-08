import { Network } from "lucide-react";
import { CreateEventForm } from "@/components/timeline/create-event-form";
import { TimelineBoard } from "@/components/timeline/timeline-board";
import { TimelineFilters } from "@/components/timeline/timeline-filters";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { requireUser } from "@/lib/auth";
import {
  listTimelineEvents,
  listTimelineFilterOptions,
} from "@/lib/timeline/queries";
import type { DatePrecision, TimelineCategory } from "@prisma/client";

export const metadata = { title: "Timeline" };

type PageProps = {
  searchParams: Promise<{
    q?: string;
    category?: string;
    precision?: string;
    civilisation?: string;
    period?: string;
  }>;
};

export default async function TimelinePage({ searchParams }: PageProps) {
  const user = await requireUser();
  const params = await searchParams;

  const [events, options] = await Promise.all([
    listTimelineEvents(user.id, {
      q: params.q,
      category: (params.category as TimelineCategory | "ALL" | undefined) ?? "ALL",
      precision: (params.precision as DatePrecision | "ALL" | undefined) ?? "ALL",
      civilisation: params.civilisation,
      period: params.period,
    }),
    listTimelineFilterOptions(user.id),
  ]);

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6">
      <PageHeader
        title="Timeline Explorer"
        description="Historical events with honest dating — exact, approximate, disputed, or unknown."
        actions={<CreateEventForm />}
      />

      <TimelineFilters
        initial={params}
        civilisations={options.civilisations}
        periods={options.periods}
      />

      {events.length === 0 ? (
        <EmptyState
          icon={Network}
          title="No timeline events yet"
          description="Add events with explicit date precision. Prefer UNKNOWN over invented prophetic dates."
        />
      ) : (
        <TimelineBoard events={events} />
      )}
    </div>
  );
}
