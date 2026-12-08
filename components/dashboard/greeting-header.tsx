import { CalendarDays } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { ProgrammeDayInfo } from "@/lib/programme";

type GreetingHeaderProps = {
  name: string;
  programme: ProgrammeDayInfo;
};

export function GreetingHeader({ name, programme }: GreetingHeaderProps) {
  const firstName = name.trim().split(/\s+/)[0] || "Learner";

  return (
    <section className="relative overflow-hidden rounded-2xl border border-border bg-card">
      <div
        aria-hidden
        className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_rgba(212,175,55,0.22),_transparent_42%),linear-gradient(135deg,_rgba(23,26,33,0.2),_transparent)] dark:bg-[radial-gradient(circle_at_top_right,_rgba(212,175,55,0.18),_transparent_45%),linear-gradient(160deg,_rgba(15,17,21,0.4),_transparent)]"
      />
      <div className="relative space-y-4 p-5 md:p-6">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="secondary" className="gap-1.5 rounded-full px-3 py-1 font-normal">
            <CalendarDays className="size-3.5 text-primary" />
            {programme.todayLabel}
            {programme.hasStarted && programme.dayNumber != null
              ? ` · Day ${programme.dayNumber}`
              : programme.daysUntilStart != null
                ? ` · Starts in ${programme.daysUntilStart} days`
                : null}
          </Badge>
        </div>

        <div>
          <h1 className="font-display text-3xl tracking-tight text-foreground md:text-4xl">
            Assalamu Alaikum, {firstName}
          </h1>
          <p className="mt-2 text-sm text-muted-foreground md:text-base">
            A lifelong journey of knowledge.
          </p>
        </div>

        <p className="text-xs text-muted-foreground">
          Programme start: 1 January 2027 · Timezone: {programme.timezone}
        </p>
      </div>
    </section>
  );
}
