"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { createQuiz } from "@/lib/actions/revision";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type DraftQuestion = {
  prompt: string;
  choices: string;
  correctIndex: number;
};

export function CreateQuizForm() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  const [questions, setQuestions] = useState<DraftQuestion[]>([
    { prompt: "", choices: "", correctIndex: 0 },
  ]);

  if (!open) {
    return (
      <Button type="button" variant="outline" onClick={() => setOpen(true)}>
        New quiz
      </Button>
    );
  }

  return (
    <form
      className="space-y-3 rounded-2xl border border-border bg-card p-4"
      onSubmit={(event) => {
        event.preventDefault();
        const formData = new FormData(event.currentTarget);
        const payloadQuestions = questions.map((question, index) => {
          const choices = question.choices
            .split("\n")
            .map((line) => line.trim())
            .filter(Boolean);
          return {
            id: `q${index + 1}`,
            prompt: question.prompt.trim(),
            choices,
            correctIndex: question.correctIndex,
          };
        });

        startTransition(async () => {
          const result = await createQuiz({
            title: String(formData.get("title") ?? ""),
            questions: payloadQuestions,
          });
          if (!result.ok) {
            toast.error(result.error);
            return;
          }
          toast.success("Quiz created");
          setOpen(false);
          router.push(`/revision/quizzes/${result.data.id}`);
        });
      }}
    >
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium">New quiz</p>
        <Button type="button" variant="ghost" size="sm" onClick={() => setOpen(false)}>
          Cancel
        </Button>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="title">Title</Label>
        <Input id="title" name="title" required placeholder="Arabic verb forms" />
      </div>

      {questions.map((question, index) => (
        <div key={index} className="space-y-2 rounded-xl border border-border p-3">
          <Label>Question {index + 1}</Label>
          <Input
            value={question.prompt}
            onChange={(e) => {
              const next = [...questions];
              next[index] = { ...question, prompt: e.target.value };
              setQuestions(next);
            }}
            placeholder="Prompt"
            required
          />
          <div className="space-y-1.5">
            <Label>Choices (one per line)</Label>
            <textarea
              value={question.choices}
              onChange={(e) => {
                const next = [...questions];
                next[index] = { ...question, choices: e.target.value };
                setQuestions(next);
              }}
              required
              className="min-h-24 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm"
              placeholder={"Option A\nOption B\nOption C"}
            />
          </div>
          <div className="space-y-1.5">
            <Label>Correct choice index (0-based)</Label>
            <Input
              type="number"
              min={0}
              max={5}
              value={question.correctIndex}
              onChange={(e) => {
                const next = [...questions];
                next[index] = {
                  ...question,
                  correctIndex: Number(e.target.value) || 0,
                };
                setQuestions(next);
              }}
            />
          </div>
        </div>
      ))}

      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          variant="outline"
          onClick={() =>
            setQuestions((current) => [
              ...current,
              { prompt: "", choices: "", correctIndex: 0 },
            ])
          }
        >
          Add question
        </Button>
        <Button type="submit" disabled={pending}>
          {pending ? "Creating…" : "Create quiz"}
        </Button>
      </div>
    </form>
  );
}
