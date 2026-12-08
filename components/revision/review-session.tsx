"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { toast } from "sonner";
import { reviewFlashcard } from "@/lib/actions/revision";
import { formatIntervalLabel } from "@/lib/services/srs";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type ReviewCard = {
  id: string;
  front: string;
  back: string;
  deck: string | null;
  intervalDays: number;
};

type ReviewSessionProps = {
  cards: ReviewCard[];
};

const RATINGS = [
  { value: "AGAIN" as const, label: "Again", hint: "Reset to 1 day" },
  { value: "HARD" as const, label: "Hard", hint: "Shorter step" },
  { value: "GOOD" as const, label: "Good", hint: "Next ladder" },
  { value: "EASY" as const, label: "Easy", hint: "Extend further" },
];

export function ReviewSession({ cards }: ReviewSessionProps) {
  const router = useRouter();
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [pending, startTransition] = useTransition();
  const [done, setDone] = useState(cards.length === 0);

  const card = cards[index];
  const progress = useMemo(
    () => (cards.length === 0 ? 0 : Math.min(index + 1, cards.length)),
    [cards.length, index],
  );

  if (done || !card) {
    return (
      <Card className="shadow-none">
        <CardHeader>
          <CardTitle className="text-base">Review complete</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="text-sm text-muted-foreground">
            {cards.length === 0
              ? "No cards are due right now."
              : `You reviewed ${cards.length} card${cards.length === 1 ? "" : "s"}.`}
          </p>
          <Button type="button" onClick={() => router.push("/revision")}>
            Back to Revision
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        Card {progress} of {cards.length}
        {card.deck ? ` · ${card.deck}` : ""} · current interval{" "}
        {formatIntervalLabel(card.intervalDays)}
      </p>

      <Card className="min-h-56 shadow-none">
        <CardHeader>
          <CardTitle className="text-lg leading-relaxed">{card.front}</CardTitle>
        </CardHeader>
        <CardContent>
          {revealed ? (
            <p className="whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">
              {card.back}
            </p>
          ) : (
            <Button type="button" onClick={() => setRevealed(true)}>
              Show answer
            </Button>
          )}
        </CardContent>
      </Card>

      {revealed ? (
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {RATINGS.map((rating) => (
            <Button
              key={rating.value}
              type="button"
              variant={rating.value === "AGAIN" ? "destructive" : "outline"}
              disabled={pending}
              className="h-auto flex-col gap-1 py-3"
              onClick={() => {
                startTransition(async () => {
                  const result = await reviewFlashcard(card.id, rating.value);
                  if (!result.ok) {
                    toast.error(result.error);
                    return;
                  }
                  toast.success(
                    `Next due in ${formatIntervalLabel(result.data.intervalDays)}`,
                  );
                  if (index + 1 >= cards.length) {
                    setDone(true);
                    router.refresh();
                    return;
                  }
                  setIndex((value) => value + 1);
                  setRevealed(false);
                });
              }}
            >
              <span>{rating.label}</span>
              <span className="text-[10px] font-normal text-muted-foreground">
                {rating.hint}
              </span>
            </Button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
