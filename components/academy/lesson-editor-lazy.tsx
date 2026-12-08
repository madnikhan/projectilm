"use client";

import dynamic from "next/dynamic";

export const LessonEditorLazy = dynamic(
  () => import("@/components/academy/lesson-editor").then((mod) => mod.LessonEditor),
  {
    ssr: false,
    loading: () => (
      <div className="h-64 animate-pulse rounded-2xl border border-border bg-muted/40" />
    ),
  },
);
