import Link from "next/link";
import { Repeat } from "lucide-react";
import { CreateCardForm } from "@/components/revision/create-card-form";
import { CreateQuizForm } from "@/components/revision/create-quiz-form";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { Badge } from "@/components/ui/badge";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { requireUser } from "@/lib/auth";
import {
  countDueFlashcards,
  listDecks,
  listFlashcards,
  listQuizzes,
} from "@/lib/revision/queries";
import { formatIntervalLabel } from "@/lib/services/srs";

export const metadata = { title: "Revision" };

export default async function RevisionPage() {
  const user = await requireUser();
  const [cards, dueCount, decks, quizzes] = await Promise.all([
    listFlashcards(user.id),
    countDueFlashcards(user.id),
    listDecks(user.id),
    listQuizzes(user.id),
  ]);

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6">
      <PageHeader
        title="Revision Centre"
        description="Flashcards with 1→3→7→14→30 day SRS, plus quizzes with persisted attempt scores."
        actions={
          <div className="flex flex-wrap gap-2">
            <CreateCardForm />
            <CreateQuizForm />
          </div>
        }
      />

      <Card className="shadow-none">
        <CardHeader className="flex flex-row items-center justify-between space-y-0">
          <div>
            <CardTitle className="text-base">Review queue</CardTitle>
            <CardDescription>
              {dueCount} card{dueCount === 1 ? "" : "s"} due now
            </CardDescription>
          </div>
          <Link
            href="/revision/review"
            className="inline-flex h-8 items-center rounded-lg bg-primary px-3 text-sm font-medium text-primary-foreground hover:bg-primary/80"
          >
            Start review
          </Link>
        </CardHeader>
      </Card>

      {decks.length > 0 ? (
        <section className="space-y-2">
          <h2 className="text-sm font-medium uppercase tracking-wide text-muted-foreground">
            Decks
          </h2>
          <div className="flex flex-wrap gap-2">
            {decks.map((deck) => (
              <Badge key={deck} variant="outline" className="rounded-full">
                {deck}
              </Badge>
            ))}
          </div>
        </section>
      ) : null}

      <section className="space-y-3">
        <h2 className="text-sm font-medium uppercase tracking-wide text-muted-foreground">
          Flashcards
        </h2>
        {cards.length === 0 ? (
          <EmptyState
            icon={Repeat}
            title="No flashcards yet"
            description="Create cards for vocabulary, definitions, or lesson checkpoints."
          />
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {cards.map((card) => {
              const due = card.dueAt.getTime() <= Date.now();
              return (
                <Card key={card.id} className="shadow-none">
                  <CardHeader className="space-y-2">
                    <div className="flex flex-wrap gap-2">
                      {card.deck ? (
                        <Badge variant="secondary" className="rounded-full text-[10px]">
                          {card.deck}
                        </Badge>
                      ) : null}
                      <Badge variant="outline" className="rounded-full text-[10px]">
                        {due ? "Due" : `In ${formatIntervalLabel(card.intervalDays)}`}
                      </Badge>
                    </div>
                    <CardTitle className="text-base line-clamp-2">{card.front}</CardTitle>
                    <CardDescription className="line-clamp-2">{card.back}</CardDescription>
                  </CardHeader>
                </Card>
              );
            })}
          </div>
        )}
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-medium uppercase tracking-wide text-muted-foreground">
          Quizzes
        </h2>
        {quizzes.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No quizzes yet. Create one to practise multiple-choice checks.
          </p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {quizzes.map((quiz) => (
              <Link key={quiz.id} href={`/revision/quizzes/${quiz.id}`} className="group">
                <Card className="h-full shadow-none transition-colors group-hover:border-primary/40">
                  <CardHeader>
                    <CardTitle className="text-base">{quiz.title}</CardTitle>
                    <CardDescription>
                      {quiz._count.attempts} attempt
                      {quiz._count.attempts === 1 ? "" : "s"}
                    </CardDescription>
                  </CardHeader>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
