import Link from "next/link";
import { notFound } from "next/navigation";
import { ProphetProfileForm } from "@/components/academy/prophet-profile-form";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { getProphetProfile } from "@/lib/academy/queries";
import { requireUser } from "@/lib/auth";

type PageProps = {
  params: Promise<{ profileId: string }>;
};

export async function generateMetadata({ params }: PageProps) {
  const { profileId } = await params;
  const user = await requireUser();
  const profile = await getProphetProfile(user.id, profileId);
  return { title: profile?.name ?? "Prophet profile" };
}

export default async function ProphetProfilePage({ params }: PageProps) {
  const { profileId } = await params;
  const user = await requireUser();
  const profile = await getProphetProfile(user.id, profileId);
  if (!profile) notFound();

  return (
    <div className="mx-auto w-full max-w-3xl space-y-6">
      <PageHeader
        title={profile.name}
        description="Prophet learning profile — references and notes only."
      />

      <p className="text-sm text-muted-foreground">
        <Link href="/academy" className="text-primary hover:underline">
          Academy
        </Link>
        {profile.subject ? (
          <>
            <span className="mx-2">/</span>
            <Link
              href={`/academy/${profile.subjectId}`}
              className="text-primary hover:underline"
            >
              {profile.subject.name}
            </Link>
          </>
        ) : null}
        <span className="mx-2">/</span>
        {profile.name}
      </p>

      <Card className="shadow-none">
        <CardContent className="pt-6">
          <ProphetProfileForm
            id={profile.id}
            initial={{
              name: profile.name,
              quranicReferences: profile.quranicReferences,
              hadithReferences: profile.hadithReferences,
              tafsirReferences: profile.tafsirReferences,
              historicalContext: profile.historicalContext,
              researchQuestions: profile.researchQuestions,
              notes: profile.notes,
              relatedLocations: profile.relatedLocations,
              relatedCivilisations: profile.relatedCivilisations,
            }}
          />
        </CardContent>
      </Card>
    </div>
  );
}
