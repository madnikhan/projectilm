"use client";

import interactionPlugin from "@fullcalendar/interaction";
import dayGridPlugin from "@fullcalendar/daygrid";
import listPlugin from "@fullcalendar/list";
import FullCalendar from "@fullcalendar/react";
import timeGridPlugin from "@fullcalendar/timegrid";
import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { rescheduleActivity } from "@/lib/actions/schedule";
import type { CalendarEventDTO } from "@/lib/schedule/queries";
import { ActivityForm } from "@/components/schedule/activity-form";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";

type SubjectOption = { id: string; name: string };

const statusColors: Record<string, string> = {
  PENDING: "#d4af37",
  COMPLETED: "#2ecc71",
  MISSED: "#c45c4e",
  RESCHEDULED: "#5b8fb9",
  CANCELLED: "#8b909a",
};

type ScheduleCalendarProps = {
  initialEvents: CalendarEventDTO[];
  subjects: SubjectOption[];
  timezone: string;
};

export function ScheduleCalendar({
  initialEvents,
  subjects,
  timezone,
}: ScheduleCalendarProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [createOpen, setCreateOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const events = useMemo(
    () =>
      initialEvents.map((event) => ({
        id: event.id,
        title: event.title,
        start: event.start,
        end: event.end,
        extendedProps: event,
        backgroundColor: statusColors[event.status] ?? "#d4af37",
        borderColor: "transparent",
      })),
    [initialEvents],
  );

  const selected = initialEvents.find((event) => event.sourceId === selectedId);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          Drag to reschedule · Click an event to edit · Timezone {timezone}
        </p>
        <Button type="button" onClick={() => setCreateOpen(true)}>
          Add activity
        </Button>
      </div>

      <Card className="shadow-none overflow-hidden">
        <CardContent className="p-2 md:p-4">
          <div className="ilm-calendar text-sm">
            <FullCalendar
              plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin, listPlugin]}
              initialView="timeGridWeek"
              headerToolbar={{
                left: "prev,next today",
                center: "title",
                right: "timeGridDay,timeGridWeek,dayGridMonth,listWeek",
              }}
              height="auto"
              editable
              eventStartEditable
              eventDurationEditable
              nowIndicator
              events={events}
              eventClick={(info) => {
                setSelectedId(info.event.extendedProps.sourceId as string);
              }}
              eventDrop={(info) => {
                const sourceId = info.event.extendedProps.sourceId as string;
                const start = info.event.start;
                const end = info.event.end;
                if (!start || !end) {
                  info.revert();
                  return;
                }
                startTransition(async () => {
                  const result = await rescheduleActivity({
                    id: sourceId,
                    startsAt: start.toISOString(),
                    endsAt: end.toISOString(),
                  });
                  if (!result.ok) {
                    toast.error(result.error);
                    info.revert();
                    return;
                  }
                  toast.success("Rescheduled");
                  router.refresh();
                });
              }}
              eventResize={(info) => {
                const sourceId = info.event.extendedProps.sourceId as string;
                const start = info.event.start;
                const end = info.event.end;
                if (!start || !end) {
                  info.revert();
                  return;
                }
                startTransition(async () => {
                  const result = await rescheduleActivity({
                    id: sourceId,
                    startsAt: start.toISOString(),
                    endsAt: end.toISOString(),
                  });
                  if (!result.ok) {
                    toast.error(result.error);
                    info.revert();
                    return;
                  }
                  toast.success("Duration updated");
                  router.refresh();
                });
              }}
            />
          </div>
          {pending ? (
            <p className="mt-2 text-xs text-muted-foreground">Saving calendar change…</p>
          ) : null}
        </CardContent>
      </Card>

      <Sheet open={createOpen} onOpenChange={setCreateOpen}>
        <SheetContent className="overflow-y-auto sm:max-w-md">
          <SheetHeader>
            <SheetTitle>New activity</SheetTitle>
          </SheetHeader>
          <div className="mt-4">
            <ActivityForm
              subjects={subjects}
              timezone={timezone}
              onDone={() => setCreateOpen(false)}
            />
          </div>
        </SheetContent>
      </Sheet>

      <Sheet open={!!selected} onOpenChange={(open) => !open && setSelectedId(null)}>
        <SheetContent className="overflow-y-auto sm:max-w-md">
          <SheetHeader>
            <SheetTitle>Edit activity</SheetTitle>
          </SheetHeader>
          <div className="mt-4">
            {selected ? (
              <ActivityForm
                subjects={subjects}
                timezone={timezone}
                initial={{
                  id: selected.sourceId,
                  title: selected.title,
                  description: selected.description,
                  startsAt: selected.start,
                  endsAt: selected.end,
                  plannedMinutes: selected.plannedMinutes,
                  status: selected.status,
                  isRecurring: selected.isRecurring,
                }}
                onDone={() => setSelectedId(null)}
              />
            ) : null}
          </div>
        </SheetContent>
      </Sheet>

      <Card className="shadow-none md:hidden">
        <CardHeader>
          <CardTitle className="text-base">Today / upcoming list</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {initialEvents.slice(0, 8).map((event) => (
            <button
              key={event.id}
              type="button"
              onClick={() => setSelectedId(event.sourceId)}
              className="flex w-full items-center justify-between rounded-2xl border border-border px-3 py-2 text-left"
            >
              <span className="text-sm font-medium">{event.title}</span>
              <span className="text-xs text-muted-foreground">{event.status}</span>
            </button>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
