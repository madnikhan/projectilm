import Link from "next/link";
import { FlaskConical } from "lucide-react";
import { CreateProjectForm } from "@/components/research/create-project-form";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { requireUser } from "@/lib/auth";
import { listResearchProjects } from "@/lib/research/queries";

export const metadata = { title: "Research" };

export default async function ResearchPage() {
  const user = await requireUser();
  const projects = await listResearchProjects(user.id);

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6">
      <PageHeader
        title="Research Laboratory"
        description="Structured projects with questions, findings, sources, and verification discipline."
        actions={<CreateProjectForm />}
      />

      {projects.length === 0 ? (
        <EmptyState
          icon={FlaskConical}
          title="No research projects yet"
          description="Create a project with a main question, then add sources and findings as you work."
        />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {projects.map((project) => (
            <Link key={project.id} href={`/research/${project.id}`} className="group">
              <Card className="h-full shadow-none transition-colors group-hover:border-primary/40">
                <CardHeader className="space-y-2">
                  <div className="flex items-start justify-between gap-3">
                    <CardTitle className="text-base">{project.title}</CardTitle>
                    <Badge variant="outline" className="shrink-0 rounded-full text-[10px]">
                      {project.status}
                    </Badge>
                  </div>
                  <CardDescription className="line-clamp-2">
                    {project.mainQuestion}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-xs text-muted-foreground">
                    {project._count.questions} questions · {project._count.findings} findings ·{" "}
                    {project._count.sources} sources · {project._count.notes} notes
                  </p>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
