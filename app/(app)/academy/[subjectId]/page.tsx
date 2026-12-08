import Link from "next/link";
import { notFound } from "next/navigation";
import { CreateCourseForm } from "@/components/academy/academy-create-forms";
import { DeleteSubjectButton } from "@/components/academy/academy-delete-buttons";
import { CurriculumMeta } from "@/components/academy/curriculum-meta";
import { ProgressBadge } from "@/components/academy/progress-badge";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getSubject } from "@/lib/academy/queries";
import { requireUser } from "@/lib/auth";

type PageProps = {
  params: Promise<{ subjectId: string }>;
};

export async function generateMetadata({ params }: PageProps) {
  const { subjectId } = await params;
  const user = await requireUser();
  const subject = await getSubject(user.id, subjectId);
  return { title: subject?.name ?? "Subject" };
}

export default async function SubjectPage({ params }: PageProps) {
  const { subjectId } = await params;
  const user = await requireUser();
  const subject = await getSubject(user.id, subjectId);
  if (!subject) notFound();

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6">
      <PageHeader
        title={subject.name}
        description={subject.description ?? "Subject workspace"}
        actions={
          <div className="flex flex-wrap gap-2">
            <CreateCourseForm subjectId={subject.id} />
            <DeleteSubjectButton id={subject.id} name={subject.name} />
          </div>
        }
      />

      <p className="text-sm text-muted-foreground">
        <Link href="/academy" className="text-primary hover:underline">
          Academy
        </Link>
        <span className="mx-2">/</span>
        {subject.name}
      </p>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">Courses</h2>
        {subject.courses.length === 0 ? (
          <p className="text-sm text-muted-foreground">No courses yet. Add one to begin.</p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {subject.courses.map((course) => (
              <Link key={course.id} href={`/academy/courses/${course.id}`}>
                <Card className="h-full shadow-none transition-colors hover:border-primary/40">
                  <CardHeader>
                    <div className="flex items-start justify-between gap-3">
                      <CardTitle className="text-base">{course.name}</CardTitle>
                      <ProgressBadge progress={course.progress} />
                    </div>
                    <CardDescription>
                      {course._count.modules} modules
                    </CardDescription>
                    <CurriculumMeta
                      difficulty={course.difficulty}
                      estimatedMinutes={course.estimatedMinutes}
                      isSystem={course.isSystem}
                      className="pt-1"
                    />
                  </CardHeader>
                  <CardContent>
                    <p className="line-clamp-3 text-sm text-muted-foreground">
                      {course.description ?? "No description yet."}
                    </p>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </section>

      {subject.prophetProfiles.length > 0 ? (
        <section className="space-y-3">
          <h2 className="text-lg font-semibold">Prophet profiles</h2>
          <p className="text-sm text-muted-foreground">
            Names only — add references yourself. No historical dates are invented.
          </p>
          <div className="grid gap-2 sm:grid-cols-2 md:grid-cols-3">
            {subject.prophetProfiles.map((profile) => (
              <Link
                key={profile.id}
                href={`/academy/prophets/${profile.id}`}
                className="rounded-2xl border border-border bg-card px-4 py-3 text-sm font-medium transition-colors hover:border-primary/40"
              >
                {profile.name}
              </Link>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
