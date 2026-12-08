import Link from "next/link";
import { notFound } from "next/navigation";
import { QuizRunner } from "@/components/revision/quiz-runner";
import { PageHeader } from "@/components/shared/page-header";
import { requireUser } from "@/lib/auth";
import { getQuiz } from "@/lib/revision/queries";

type PageProps = {
  params: Promise<{ quizId: string }>;
};

type QuizQuestion = {
  id: string;
  prompt: string;
  choices: string[];
  correctIndex: number;
};

export async function generateMetadata({ params }: PageProps) {
  const { quizId } = await params;
  return { title: `Quiz · ${quizId.slice(0, 8)}` };
}

function parseQuestions(raw: unknown): QuizQuestion[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((item) => {
      if (!item || typeof item !== "object") return null;
      const value = item as Record<string, unknown>;
      if (
        typeof value.id !== "string" ||
        typeof value.prompt !== "string" ||
        !Array.isArray(value.choices) ||
        typeof value.correctIndex !== "number"
      ) {
        return null;
      }
      return {
        id: value.id,
        prompt: value.prompt,
        choices: value.choices.filter((choice): choice is string => typeof choice === "string"),
        correctIndex: value.correctIndex,
      };
    })
    .filter((item): item is QuizQuestion => item !== null);
}

export default async function QuizPage({ params }: PageProps) {
  const user = await requireUser();
  const { quizId } = await params;
  const quiz = await getQuiz(user.id, quizId);
  if (!quiz) notFound();

  const questions = parseQuestions(quiz.questions);

  return (
    <div className="mx-auto w-full max-w-3xl space-y-6">
      <PageHeader
        title={quiz.title}
        description="Submit an attempt to persist your score."
        actions={
          <Link href="/revision" className="text-sm text-muted-foreground hover:text-foreground">
            ← Revision
          </Link>
        }
      />
      <QuizRunner
        quiz={{ id: quiz.id, title: quiz.title, questions }}
        attempts={quiz.attempts}
      />
    </div>
  );
}
