import Link from "next/link";
import { notFound } from "next/navigation";
import { CreateActivityForm } from "@/components/academy/academy-create-forms";
import {
  DeleteActivityButton,
  DeleteLessonButton,
} from "@/components/academy/academy-delete-buttons";
import { CurriculumMeta } from "@/components/academy/curriculum-meta";
import { LessonEditorLazy } from "@/components/academy/lesson-editor-lazy";
import { PageHeader } from "@/components/shared/page-header";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getLesson } from "@/lib/academy/queries";
import { requireUser } from "@/lib/auth";

type PageProps = {
  params: Promise<{ lessonId: string }>;
};

export async function generateMetadata({ params }: PageProps) {
  const { lessonId } = await params;
  const user = await requireUser();
  const lesson = await getLesson(user.id, lessonId);
  return { title: lesson?.name ?? "Lesson" };
}

export default async function LessonPage({ params }: PageProps) {
  const { lessonId } = await params;
  const user = await requireUser();
  const lesson = await getLesson(user.id, lessonId);
  if (!lesson) notFound();

  const status = lesson.progress[0]?.status ?? "NOT_STARTED";

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6">
      <PageHeader
        title={lesson.name}
        description="Lesson content, objectives, activities, and progress."
        actions={
          <DeleteLessonButton
            id={lesson.id}
            name={lesson.name}
            moduleId={lesson.moduleId}
          />
        }
      />

      <p className="text-sm text-muted-foreground">
        <Link
          href={`/academy/${lesson.module.course.subjectId}`}
          className="text-primary hover:underline"
        >
          {lesson.module.course.subject.name}
        </Link>
        <span className="mx-2">/</span>
        <Link
          href={`/academy/courses/${lesson.module.courseId}`}
          className="text-primary hover:underline"
        >
          {lesson.module.course.name}
        </Link>
        <span className="mx-2">/</span>
        <Link
          href={`/academy/modules/${lesson.moduleId}`}
          className="text-primary hover:underline"
        >
          {lesson.module.name}
        </Link>
        <span className="mx-2">/</span>
        {lesson.name}
      </p>

      <CurriculumMeta
        difficulty={lesson.difficulty}
        estimatedMinutes={lesson.estimatedMinutes}
        isSystem={lesson.isSystem}
      />

      <Card className="shadow-none">
        <CardHeader>
          <CardTitle className="text-base">Lesson editor</CardTitle>
        </CardHeader>
        <CardContent>
          <LessonEditorLazy
            lessonId={lesson.id}
            initialName={lesson.name}
            initialObjectives={lesson.objectives}
            initialEstimatedMinutes={lesson.estimatedMinutes}
            initialContent={lesson.content}
            status={status}
          />
        </CardContent>
      </Card>

      <Card className="shadow-none">
        <CardHeader className="flex flex-row items-center justify-between gap-3 space-y-0">
          <CardTitle className="text-base">Activities</CardTitle>
          <CreateActivityForm lessonId={lesson.id} />
        </CardHeader>
        <CardContent className="space-y-2">
          {lesson.activities.length === 0 ? (
            <p className="text-sm text-muted-foreground">No activities yet.</p>
          ) : (
            lesson.activities.map((activity) => (
              <div
                key={activity.id}
                className="flex items-center justify-between gap-3 rounded-2xl border border-border px-3 py-2.5"
              >
                <div>
                  <p className="text-sm font-medium">{activity.title}</p>
                  <Badge variant="outline" className="mt-1 rounded-full">
                    {activity.type}
                  </Badge>
                </div>
                <DeleteActivityButton id={activity.id} title={activity.title} />
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
