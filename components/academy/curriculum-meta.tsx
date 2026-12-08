import type { ReactNode } from "react";
import type { DifficultyLevel } from "@prisma/client";
import { Badge } from "@/components/ui/badge";

const difficultyLabel: Record<DifficultyLevel, string> = {
  BEGINNER: "Beginner",
  INTERMEDIATE: "Intermediate",
  ADVANCED: "Advanced",
};

export function CurriculumMeta({
  difficulty,
  estimatedMinutes,
  isSystem,
  className,
}: {
  difficulty?: DifficultyLevel | null;
  estimatedMinutes?: number | null;
  isSystem?: boolean;
  className?: string;
}) {
  const parts: ReactNode[] = [];

  if (isSystem) {
    parts.push(
      <Badge key="system" variant="secondary" className="rounded-md font-normal">
        Curriculum
      </Badge>,
    );
  }
  if (difficulty) {
    parts.push(
      <Badge key="diff" variant="outline" className="rounded-md font-normal">
        {difficultyLabel[difficulty]}
      </Badge>,
    );
  }
  if (estimatedMinutes != null && estimatedMinutes > 0) {
    parts.push(
      <span key="mins" className="text-xs text-muted-foreground">
        {estimatedMinutes} min
      </span>,
    );
  }

  if (parts.length === 0) return null;

  return (
    <div className={`flex flex-wrap items-center gap-1.5 ${className ?? ""}`}>
      {parts}
    </div>
  );
}
