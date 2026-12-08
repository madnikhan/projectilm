import Link from "next/link";
import {
  BookOpen,
  CalendarDays,
  FilePlus2,
  FlaskConical,
  Play,
  Repeat,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const actions = [
  { href: "/timer", label: "Start studying", icon: Play, hint: "Live" },
  { href: "/academy", label: "Continue lesson", icon: BookOpen, hint: "Live" },
  { href: "/library", label: "Add note", icon: FilePlus2, hint: "Live" },
  { href: "/schedule", label: "Open schedule", icon: CalendarDays, hint: "Live" },
  { href: "/revision/review", label: "Start revision", icon: Repeat, hint: "Live" },
  { href: "/research", label: "Create research", icon: FlaskConical, hint: "Live" },
] as const;

export function QuickActions() {
  return (
    <Card className="shadow-none">
      <CardHeader className="pb-2">
        <CardTitle className="text-base">Quick Actions</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {actions.map((action) => {
            const Icon = action.icon;
            return (
              <Link
                key={action.href}
                href={action.href}
                className="flex flex-col gap-2 rounded-2xl border border-border bg-background/50 p-3 transition-colors hover:border-primary/40 hover:bg-primary/5"
              >
                <Icon className="size-4 text-primary" />
                <span className="text-sm font-medium leading-tight">{action.label}</span>
                <span className="text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
                  {action.hint}
                </span>
              </Link>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
