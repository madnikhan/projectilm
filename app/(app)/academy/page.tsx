import Link from "next/link";
import { BookOpen } from "lucide-react";
import { CreateSubjectForm } from "@/components/academy/academy-create-forms";
import { ProgressBadge } from "@/components/academy/progress-badge";
import { PageHeader } from "@/components/shared/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { listSubjects } from "@/lib/academy/queries";
import { requireUser } from "@/lib/auth";

export const metadata = { title: "Academy" };

export default async function AcademyPage() {
  const user = await requireUser();
  const subjects = await listSubjects(user.id);

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6">
      <PageHeader
        title="Learning Academy"
        description="Subject → Course → Module → Lesson. Seeded department shells are ready to expand."
        actions={<CreateSubjectForm />}
      />

      {subjects.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="No subjects yet"
          description="Create your first subject or run the database seed to load departments A–H."
        />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {subjects.map((subject) => (
            <Link key={subject.id} href={`/academy/${subject.id}`} className="group">
              <Card className="h-full shadow-none transition-colors group-hover:border-primary/40">
                <CardHeader className="space-y-2">
                  <div className="flex items-start justify-between gap-3">
                    <CardTitle className="text-base">{subject.name}</CardTitle>
                    <ProgressBadge progress={subject.progress} />
                  </div>
                  <CardDescription>
                    {subject.departmentCode ? `${subject.departmentCode} · ` : null}
                    {subject._count.courses} courses
                    {subject._count.prophetProfiles > 0
                      ? ` · ${subject._count.prophetProfiles} prophet profiles`
                      : null}
                    {subject.isSystem ? " · Curriculum" : null}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="line-clamp-3 text-sm text-muted-foreground">
                    {subject.description ?? "No description yet."}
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
