import Link from "next/link";
import { notFound } from "next/navigation";
import { ProjectWorkspace } from "@/components/research/project-workspace";
import { PageHeader } from "@/components/shared/page-header";
import { requireUser } from "@/lib/auth";
import {
  getResearchProject,
  listAttachmentsForEntity,
} from "@/lib/research/queries";

type PageProps = {
  params: Promise<{ projectId: string }>;
};

export async function generateMetadata({ params }: PageProps) {
  const { projectId } = await params;
  return { title: `Research · ${projectId.slice(0, 8)}` };
}

export default async function ResearchProjectPage({ params }: PageProps) {
  const user = await requireUser();
  const { projectId } = await params;
  const project = await getResearchProject(user.id, projectId);
  if (!project) notFound();

  const attachments = await listAttachmentsForEntity(
    user.id,
    "RESEARCH_PROJECT",
    project.id,
  );

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6">
      <PageHeader
        title={project.title}
        description="Questions, findings, sources, and attachments for this project."
        actions={
          <Link href="/research" className="text-sm text-muted-foreground hover:text-foreground">
            ← All projects
          </Link>
        }
      />
      <ProjectWorkspace project={project} attachments={attachments} />
    </div>
  );
}
