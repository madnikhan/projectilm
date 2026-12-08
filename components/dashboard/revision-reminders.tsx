import Link from "next/link";
import { Repeat } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type RevisionRemindersProps = {
  dueCount: number;
};

export function RevisionReminders({ dueCount }: RevisionRemindersProps) {
  return (
    <Card className="shadow-none">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-base">Revision Reminders</CardTitle>
        <Link href="/revision/review" className="text-sm font-medium text-primary hover:underline">
          Review
        </Link>
      </CardHeader>
      <CardContent>
        <div className="flex items-center gap-3 rounded-2xl border border-border bg-background/50 p-4">
          <div className="flex size-10 items-center justify-center rounded-xl border border-border text-primary">
            <Repeat className="size-4" />
          </div>
          <div>
            <p className="text-sm font-medium">
              {dueCount} card{dueCount === 1 ? "" : "s"} due today
            </p>
            <p className="text-xs text-muted-foreground">
              {dueCount > 0
                ? "Open the review queue to keep intervals healthy."
                : "No due cards — create flashcards in Revision Centre."}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
