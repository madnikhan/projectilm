"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { toast } from "sonner";
import { deleteQuiz, submitQuizAttempt } from "@/lib/actions/revision";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type QuizQuestion = {
  id: string;
  prompt: string;
  choices: string[];
  correctIndex: number;
};

type QuizRunnerProps = {
  quiz: {
    id: string;
    title: string;
    questions: QuizQuestion[];
  };
  attempts: Array<{
    id: string;
    score: number | null;
    completedAt: Date | null;
  }>;
};

export function QuizRunner({ quiz, attempts }: QuizRunnerProps) {
  const router = useRouter();
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [pending, startTransition] = useTransition();
  const [lastScore, setLastScore] = useState<number | null>(null);

  const answeredCount = useMemo(
    () => Object.keys(answers).length,
    [answers],
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-muted-foreground">
          {quiz.questions.length} questions · {attempts.length} saved attempt
          {attempts.length === 1 ? "" : "s"}
        </p>
        <Button
          type="button"
          variant="destructive"
          size="sm"
          disabled={pending}
          onClick={() => {
            if (!window.confirm(`Delete quiz “${quiz.title}”?`)) return;
            startTransition(async () => {
              const result = await deleteQuiz(quiz.id);
              if (!result.ok) {
                toast.error(result.error);
                return;
              }
              toast.success("Quiz deleted");
              router.push("/revision");
            });
          }}
        >
          Delete quiz
        </Button>
      </div>

      {quiz.questions.map((question, index) => (
        <Card key={question.id} className="shadow-none">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">
              {index + 1}. {question.prompt}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {question.choices.map((choice, choiceIndex) => {
              const selected = answers[question.id] === choiceIndex;
              return (
                <button
                  key={`${question.id}-${choiceIndex}`}
                  type="button"
                  onClick={() =>
                    setAnswers((current) => ({
                      ...current,
                      [question.id]: choiceIndex,
                    }))
                  }
                  className={`block w-full rounded-xl border px-3 py-2 text-left text-sm transition-colors ${
                    selected
                      ? "border-primary bg-primary/10"
                      : "border-border hover:border-primary/40"
                  }`}
                >
                  {choice}
                </button>
              );
            })}
          </CardContent>
        </Card>
      ))}

      <div className="flex flex-wrap items-center gap-3">
        <Button
          type="button"
          disabled={pending || answeredCount < quiz.questions.length}
          onClick={() => {
            startTransition(async () => {
              const result = await submitQuizAttempt({
                quizId: quiz.id,
                answers,
              });
              if (!result.ok) {
                toast.error(result.error);
                return;
              }
              setLastScore(result.data.score);
              toast.success(
                `Score saved: ${Math.round(result.data.score * 100)}%`,
              );
              router.refresh();
            });
          }}
        >
          {pending ? "Submitting…" : "Submit attempt"}
        </Button>
        {lastScore != null ? (
          <p className="text-sm text-muted-foreground">
            Latest score: {Math.round(lastScore * 100)}%
          </p>
        ) : null}
      </div>

      {attempts.length > 0 ? (
        <div className="space-y-2">
          <h3 className="text-sm font-medium">Recent attempts</h3>
          <ul className="space-y-1 text-sm text-muted-foreground">
            {attempts.map((attempt) => (
              <li key={attempt.id}>
                {attempt.score == null
                  ? "In progress"
                  : `${Math.round(attempt.score * 100)}%`}
                {attempt.completedAt
                  ? ` · ${new Date(attempt.completedAt).toLocaleString()}`
                  : ""}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
