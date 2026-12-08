"use client";

import dynamic from "next/dynamic";

export const StudyChartsLazy = dynamic(
  () =>
    import("@/components/analytics/study-charts").then((mod) => mod.StudyCharts),
  {
    ssr: false,
    loading: () => (
      <div className="h-64 animate-pulse rounded-2xl border border-border bg-muted/40" />
    ),
  },
);
