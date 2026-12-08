"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { toast } from "sonner";
import { deleteAttachment, uploadAttachment } from "@/lib/actions/attachments";
import { Button } from "@/components/ui/button";

type AttachmentItem = {
  id: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
};

type AttachmentsPanelProps = {
  entityType:
    | "RESEARCH_PROJECT"
    | "KNOWLEDGE_NOTE"
    | "SOURCE"
    | "RESEARCH_NOTE"
    | "LESSON";
  entityId: string;
  items: AttachmentItem[];
};

export function AttachmentsPanel({
  entityType,
  entityId,
  items,
}: AttachmentsPanelProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  return (
    <div className="space-y-3">
      <form
        className="flex flex-wrap items-end gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          const form = event.currentTarget;
          const formData = new FormData(form);
          formData.set("entityType", entityType);
          formData.set("entityId", entityId);
          startTransition(async () => {
            const result = await uploadAttachment(formData);
            if (!result.ok) {
              toast.error(result.error);
              return;
            }
            toast.success("Attachment uploaded");
            form.reset();
            router.refresh();
          });
        }}
      >
        <input
          type="file"
          name="file"
          required
          accept="image/*,application/pdf,text/plain,text/markdown,.md"
          className="block w-full max-w-sm text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-primary file:px-3 file:py-1.5 file:text-primary-foreground"
        />
        <Button type="submit" size="sm" disabled={pending}>
          {pending ? "Uploading…" : "Upload"}
        </Button>
      </form>

      {items.length === 0 ? (
        <p className="text-sm text-muted-foreground">No attachments yet.</p>
      ) : (
        <ul className="space-y-2">
          {items.map((item) => (
            <li
              key={item.id}
              className="flex items-center justify-between gap-3 rounded-xl border border-border px-3 py-2 text-sm"
            >
              <a
                href={`/api/attachments/${item.id}`}
                target="_blank"
                rel="noreferrer"
                className="truncate text-primary hover:underline"
              >
                {item.fileName}
              </a>
              <div className="flex items-center gap-2">
                <span className="text-xs text-muted-foreground">
                  {Math.max(1, Math.round(item.sizeBytes / 1024))} KB
                </span>
                <Button
                  type="button"
                  size="sm"
                  variant="destructive"
                  disabled={pending}
                  onClick={() => {
                    if (!window.confirm(`Delete ${item.fileName}?`)) return;
                    startTransition(async () => {
                      const result = await deleteAttachment(item.id);
                      if (!result.ok) {
                        toast.error(result.error);
                        return;
                      }
                      toast.success("Attachment deleted");
                      router.refresh();
                    });
                  }}
                >
                  Remove
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}
      <p className="text-xs text-muted-foreground">
        Allowed: images, PDF, text/markdown · Max 8 MB · Stored locally in Phase 4 (Supabase-ready path later)
      </p>
    </div>
  );
}
