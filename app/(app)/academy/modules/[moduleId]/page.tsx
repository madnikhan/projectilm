import Link from "next/link";
import { notFound } from "next/navigation";
import { CreateLessonForm } from "@/components/academy/academy-create-forms";
import { DeleteModuleButton } from "@/components/academy/academy-delete-buttons";
import { CurriculumMeta } from "@/components/academy/curriculum-meta";
import { PageHeader } from "@/components/shared/page-header";
import { Badge } from "@/components/ui/badge";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getModule } from "@/lib/academy/queries";
import { requireUser } from "@/lib/auth";

type PageProps = {
  params: Promise<{ moduleId: string }>;
};

export async function generateMetadata({ params }: PageProps) {
  const { moduleId } = await params;
  const user = await requireUser();
  const module = await getModule(user.id, moduleId);
  return { title: module?.name ?? "Module" };
}

const statusLabel = {
  NOT_STARTED: "Not started",
  IN_PROGRESS: "In progress",
  COMPLETED: "Completed",
} as const;

export default async function ModulePage({ params }: PageProps) {
  const { moduleId } = await params;
  const user = await requireUser();
  const module = await getModule(user.id, moduleId);
  if (!module) notFound();

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6">
      <PageHeader
        title={module.name}
        description={module.description ?? "Module workspace"}
        actions={
          <div className="flex flex-wrap gap-2">
            <CreateLessonForm moduleId={module.id} />
            <DeleteModuleButton
              id={module.id}
              name={module.name}
              courseId={module.courseId}
            />
          </div>
        }
      />

      <p className="text-sm text-muted-foreground">
        <Link href={`/academy/${module.course.subjectId}`} className="text-primary hover:underline">
          {module.course.subject.name}
        </Link>
        <span className="mx-2">/</span>
        <Link
          href={`/academy/courses/${module.courseId}`}
          className="text-primary hover:underline"
        >
          {module.course.name}
        </Link>
        <span className="mx-2">/</span>
        {module.name}
      </p>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">Lessons</h2>
        {module.lessons.length === 0 ? (
          <p className="text-sm text-muted-foreground">No lessons yet.</p>
        ) : (
          <div className="grid gap-3">
            {module.lessons.map((lesson) => {
              const status = lesson.progress[0]?.status ?? "NOT_STARTED";
              return (
                <Link key={lesson.id} href={`/academy/lessons/${lesson.id}`}>
                  <Card className="shadow-none transition-colors hover:border-primary/40">
                    <CardHeader className="flex flex-row items-start justify-between gap-3 space-y-0">
                      <div>
                        <CardTitle className="text-base">{lesson.name}</CardTitle>
                        <CardDescription>
                          {lesson._count.activities} activities
                        </CardDescription>
                        <CurriculumMeta
                          difficulty={lesson.difficulty}
                          estimatedMinutes={lesson.estimatedMinutes}
                          isSystem={lesson.isSystem}
                          className="pt-1"
                        />
                      </div>
                      <Badge variant="outline" className="rounded-full">
                        {statusLabel[status]}
                      </Badge>
                    </CardHeader>
                  </Card>
                </Link>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
