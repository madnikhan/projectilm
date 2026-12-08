"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

type ConfirmDeleteButtonProps = {
  label?: string;
  confirmMessage: string;
  onDelete: () => Promise<{ ok: true; data: undefined } | { ok: false; error: string }>;
  redirectTo?: string;
};

export function ConfirmDeleteButton({
  label = "Delete",
  confirmMessage,
  onDelete,
  redirectTo,
}: ConfirmDeleteButtonProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  return (
    <Button
      type="button"
      variant="destructive"
      size="sm"
      disabled={pending}
      onClick={() => {
        if (!window.confirm(confirmMessage)) return;
        startTransition(async () => {
          const result = await onDelete();
          if (!result.ok) {
            toast.error(result.error);
            return;
          }
          toast.success("Deleted");
          if (redirectTo) router.push(redirectTo);
          else router.refresh();
        });
      }}
    >
      {pending ? "Deleting…" : label}
    </Button>
  );
}
