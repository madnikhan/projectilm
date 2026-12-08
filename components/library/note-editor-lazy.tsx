"use client";

import dynamic from "next/dynamic";

export const NoteEditorLazy = dynamic(
  () => import("@/components/library/note-editor").then((mod) => mod.NoteEditor),
  {
    ssr: false,
    loading: () => (
      <div className="h-72 animate-pulse rounded-2xl border border-border bg-muted/40" />
    ),
  },
);
