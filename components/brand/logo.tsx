import { BookOpen } from "lucide-react";
import { cn } from "@/lib/utils";

type LogoProps = {
  className?: string;
  showWordmark?: boolean;
  compact?: boolean;
};

export function Logo({ className, showWordmark = true, compact = false }: LogoProps) {
  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      <div
        className={cn(
          "flex items-center justify-center rounded-xl border border-primary/30 bg-primary/10 text-primary",
          compact ? "size-8" : "size-10",
        )}
      >
        <BookOpen className={cn(compact ? "size-4" : "size-5")} strokeWidth={1.75} />
      </div>
      {showWordmark ? (
        <div className="min-w-0 leading-tight">
          <p className={cn("font-semibold tracking-tight text-foreground", compact ? "text-sm" : "text-base")}>
            ILM Academy
          </p>
          {!compact ? (
            <p className="text-[11px] text-muted-foreground">Learn · Research · Discover</p>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
