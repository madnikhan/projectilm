"use client";

import Placeholder from "@tiptap/extension-placeholder";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { toast } from "sonner";
import { updateLesson, setLessonProgressStatus } from "@/lib/actions/academy";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { JSONContent } from "@tiptap/react";

type LessonEditorProps = {
  lessonId: string;
  initialName: string;
  initialObjectives?: string | null;
  initialEstimatedMinutes?: number | null;
  initialContent?: unknown;
  status?: "NOT_STARTED" | "IN_PROGRESS" | "COMPLETED";
};

export function LessonEditor({
  lessonId,
  initialName,
  initialObjectives,
  initialEstimatedMinutes,
  initialContent,
  status = "NOT_STARTED",
}: LessonEditorProps) {
  const router = useRouter();
  const [name, setName] = useState(initialName);
  const [objectives, setObjectives] = useState(initialObjectives ?? "");
  const [estimatedMinutes, setEstimatedMinutes] = useState(
    initialEstimatedMinutes != null ? String(initialEstimatedMinutes) : "",
  );
  const [pending, startTransition] = useTransition();

  const editor = useEditor({
    extensions: [
      StarterKit,
      Placeholder.configure({
        placeholder: "Write lesson content…",
      }),
    ],
    content: (initialContent as JSONContent | null) ?? {
      type: "doc",
      content: [{ type: "paragraph" }],
    },
    immediatelyRender: false,
    editorProps: {
      attributes: {
        class:
          "prose prose-invert max-w-none min-h-48 rounded-2xl border border-border bg-background px-4 py-3 text-sm focus:outline-none",
      },
    },
  });

  useEffect(() => {
    return () => {
      editor?.destroy();
    };
  }, [editor]);

  function save() {
    startTransition(async () => {
      const result = await updateLesson(lessonId, {
        name,
        objectives,
        estimatedMinutes: estimatedMinutes === "" ? null : Number(estimatedMinutes),
        content: editor?.getJSON() ?? null,
      });
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success("Lesson saved");
      router.refresh();
    });
  }

  function setStatus(next: "NOT_STARTED" | "IN_PROGRESS" | "COMPLETED") {
    startTransition(async () => {
      const result = await setLessonProgressStatus(lessonId, next);
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success(`Marked as ${next.replaceAll("_", " ").toLowerCase()}`);
      router.refresh();
    });
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="lesson-name">Title</Label>
          <Input id="lesson-name" value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="lesson-objectives">Objectives</Label>
          <textarea
            id="lesson-objectives"
            value={objectives}
            onChange={(e) => setObjectives(e.target.value)}
            className="min-h-24 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="lesson-minutes">Estimated minutes</Label>
          <Input
            id="lesson-minutes"
            type="number"
            min={0}
            value={estimatedMinutes}
            onChange={(e) => setEstimatedMinutes(e.target.value)}
          />
        </div>
        <div className="space-y-1.5">
          <Label>Status</Label>
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              size="sm"
              variant={status === "NOT_STARTED" ? "default" : "outline"}
              disabled={pending}
              onClick={() => setStatus("NOT_STARTED")}
            >
              Not started
            </Button>
            <Button
              type="button"
              size="sm"
              variant={status === "IN_PROGRESS" ? "default" : "outline"}
              disabled={pending}
              onClick={() => setStatus("IN_PROGRESS")}
            >
              In progress
            </Button>
            <Button
              type="button"
              size="sm"
              variant={status === "COMPLETED" ? "default" : "outline"}
              disabled={pending}
              onClick={() => setStatus("COMPLETED")}
            >
              Completed
            </Button>
          </div>
        </div>
      </div>

      <div className="space-y-1.5">
        <Label>Content</Label>
        <EditorContent editor={editor} />
      </div>

      <Button type="button" onClick={save} disabled={pending}>
        {pending ? "Saving…" : "Save lesson"}
      </Button>
    </div>
  );
}
