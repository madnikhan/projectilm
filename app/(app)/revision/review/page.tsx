import Link from "next/link";
import { ReviewSession } from "@/components/revision/review-session";
import { PageHeader } from "@/components/shared/page-header";
import { requireUser } from "@/lib/auth";
import { getDueFlashcards } from "@/lib/revision/queries";

export const metadata = { title: "Review" };

export default async function ReviewPage() {
  const user = await requireUser();
  const cards = await getDueFlashcards(user.id);

  return (
    <div className="mx-auto w-full max-w-3xl space-y-6">
      <PageHeader
        title="Review session"
        description="Rate each card Again / Hard / Good / Easy to schedule the next due date."
        actions={
          <Link href="/revision" className="text-sm text-muted-foreground hover:text-foreground">
            ← Revision
          </Link>
        }
      />
      <ReviewSession cards={cards} />
    </div>
  );
}
