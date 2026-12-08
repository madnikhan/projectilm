import Link from "next/link";
import { Play } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function ContinueStudyingButton() {
  return (
    <Link
      href="/timer"
      className={cn(
        buttonVariants({ size: "lg" }),
        "h-12 w-full rounded-2xl text-base font-semibold",
      )}
    >
      <Play className="size-4 fill-current" />
      Continue Studying
    </Link>
  );
}
