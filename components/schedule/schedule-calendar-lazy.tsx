"use client";

import dynamic from "next/dynamic";

export const ScheduleCalendarLazy = dynamic(
  () =>
    import("@/components/schedule/schedule-calendar").then(
      (mod) => mod.ScheduleCalendar,
    ),
  {
    ssr: false,
    loading: () => (
      <div className="h-[480px] animate-pulse rounded-2xl border border-border bg-muted/40" />
    ),
  },
);
