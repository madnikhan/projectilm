import Link from "next/link";
import { FlaskConical } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type ActiveResearchCardProps = {
  project: {
    id: string;
    title: string;
    mainQuestion: string;
    status: string;
  } | null;
};

export function ActiveResearchCard({ project }: ActiveResearchCardProps) {
  return (
    <Card className="shadow-none">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-base">Active Research</CardTitle>
        <Link
          href={project ? `/research/${project.id}` : "/research"}
          className="text-sm font-medium text-primary hover:underline"
        >
          {project ? "Open project" : "Open lab"}
        </Link>
      </CardHeader>
      <CardContent>
        {project ? (
          <div className="flex items-start gap-3 rounded-2xl border border-border bg-background/50 p-4">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-border bg-card text-primary">
              <FlaskConical className="size-4" />
            </div>
            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <p className="font-medium">{project.title}</p>
                <Badge variant="outline" className="rounded-full text-[10px]">
                  {project.status}
                </Badge>
              </div>
              <p className="line-clamp-2 text-sm text-muted-foreground">
                {project.mainQuestion}
              </p>
            </div>
          </div>
        ) : (
          <div className="flex items-start gap-3 rounded-2xl border border-dashed border-border bg-background/50 p-4">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-border bg-card text-primary">
              <FlaskConical className="size-4" />
            </div>
            <div className="min-w-0">
              <p className="font-medium">No active research project</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Start a Research Laboratory project to track questions, sources, and findings.
              </p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
