import Link from "next/link";
import { notFound } from "next/navigation";
import { CreateModuleForm } from "@/components/academy/academy-create-forms";
import { DeleteCourseButton } from "@/components/academy/academy-delete-buttons";
import { CurriculumMeta } from "@/components/academy/curriculum-meta";
import { ProgressBadge } from "@/components/academy/progress-badge";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getCourse } from "@/lib/academy/queries";
import { requireUser } from "@/lib/auth";

type PageProps = {
  params: Promise<{ courseId: string }>;
};

export async function generateMetadata({ params }: PageProps) {
  const { courseId } = await params;
  const user = await requireUser();
  const course = await getCourse(user.id, courseId);
  return { title: course?.name ?? "Course" };
}

export default async function CoursePage({ params }: PageProps) {
  const { courseId } = await params;
  const user = await requireUser();
  const course = await getCourse(user.id, courseId);
  if (!course) notFound();

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6">
      <PageHeader
        title={course.name}
        description={course.description ?? "Course workspace"}
        actions={
          <div className="flex flex-wrap gap-2">
            <CreateModuleForm courseId={course.id} />
            <DeleteCourseButton
              id={course.id}
              name={course.name}
              subjectId={course.subjectId}
            />
          </div>
        }
      />

      <CurriculumMeta
        difficulty={course.difficulty}
        estimatedMinutes={course.estimatedMinutes}
        isSystem={course.isSystem}
      />

      <p className="text-sm text-muted-foreground">
        <Link href="/academy" className="text-primary hover:underline">
          Academy
        </Link>
        <span className="mx-2">/</span>
        <Link href={`/academy/${course.subjectId}`} className="text-primary hover:underline">
          {course.subject.name}
        </Link>
        <span className="mx-2">/</span>
        {course.name}
        <span className="mx-2">·</span>
        <ProgressBadge progress={course.progress} />
      </p>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">Modules</h2>
        {course.modules.length === 0 ? (
          <p className="text-sm text-muted-foreground">No modules yet.</p>
        ) : (
          <div className="grid gap-3">
            {course.modules.map((module) => (
              <Link key={module.id} href={`/academy/modules/${module.id}`}>
                <Card className="shadow-none transition-colors hover:border-primary/40">
                  <CardHeader className="flex flex-row items-start justify-between gap-3 space-y-0">
                    <div>
                      <CardTitle className="text-base">{module.name}</CardTitle>
                      <CardDescription>
                        {module.lessons.length} lessons
                      </CardDescription>
                    </div>
                    <ProgressBadge progress={module.progress} />
                  </CardHeader>
                  {module.description ? (
                    <CardContent>
                      <p className="text-sm text-muted-foreground">{module.description}</p>
                    </CardContent>
                  ) : null}
                </Card>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
