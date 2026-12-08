import { prisma } from "@/lib/db";

export const BACKUP_VERSION = 1 as const;

export type UserBackup = {
  version: typeof BACKUP_VERSION;
  exportedAt: string;
  user: {
    id: string;
    email: string | null;
    name: string | null;
    totalXp: number;
    level: number;
    currentStreak: number;
    longestStreak: number;
  };
  preferences: unknown;
  studyGoals: unknown;
  subjects: unknown;
  courses: unknown;
  modules: unknown;
  lessons: unknown;
  lessonActivities: unknown;
  lessonProgress: unknown;
  prophetProfiles: unknown;
  scheduleActivities: unknown;
  studySessions: unknown;
  researchProjects: unknown;
  researchQuestions: unknown;
  researchNotes: unknown;
  researchFindings: unknown;
  sources: unknown;
  knowledgeNotes: unknown;
  noteConnections: unknown;
  timelineEvents: unknown;
  flashcards: unknown;
  reviewHistory: unknown;
  quizzes: unknown;
  quizAttempts: unknown;
  progressRecords: unknown;
  xpLedger: unknown;
  userAchievements: unknown;
  attachments: Array<{
    id: string;
    entityType: string;
    entityId: string;
    fileName: string;
    mimeType: string;
    sizeBytes: number;
    storagePath: string;
    createdAt: Date;
    note: string;
  }>;
};

/** Build a JSON-serialisable backup of the signed-in user's durable data. */
export async function buildUserBackup(userId: string): Promise<UserBackup> {
  const [
    user,
    preferences,
    studyGoals,
    subjects,
    courses,
    modules,
    lessons,
    lessonActivities,
    lessonProgress,
    prophetProfiles,
    scheduleActivities,
    studySessions,
    researchProjects,
    researchQuestions,
    researchNotes,
    researchFindings,
    sources,
    knowledgeNotes,
    noteConnections,
    timelineEvents,
    flashcards,
    reviewHistory,
    quizzes,
    quizAttempts,
    progressRecords,
    xpLedger,
    userAchievements,
    attachments,
  ] = await Promise.all([
    prisma.user.findUniqueOrThrow({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        name: true,
        totalXp: true,
        level: true,
        currentStreak: true,
        longestStreak: true,
      },
    }),
    prisma.userPreferences.findUnique({ where: { userId } }),
    prisma.studyGoals.findUnique({ where: { userId } }),
    prisma.subject.findMany({ where: { userId }, orderBy: { sortOrder: "asc" } }),
    prisma.course.findMany({ where: { userId }, orderBy: { sortOrder: "asc" } }),
    prisma.module.findMany({ where: { userId }, orderBy: { sortOrder: "asc" } }),
    prisma.lesson.findMany({ where: { userId }, orderBy: { sortOrder: "asc" } }),
    prisma.lessonActivity.findMany({ where: { userId } }),
    prisma.lessonProgress.findMany({ where: { userId } }),
    prisma.prophetProfile.findMany({ where: { userId }, orderBy: { sortOrder: "asc" } }),
    prisma.scheduleActivity.findMany({ where: { userId }, orderBy: { startsAt: "asc" } }),
    prisma.studySession.findMany({ where: { userId }, orderBy: { startedAt: "desc" } }),
    prisma.researchProject.findMany({ where: { userId }, orderBy: { updatedAt: "desc" } }),
    prisma.researchQuestion.findMany({ where: { userId } }),
    prisma.researchNote.findMany({ where: { userId } }),
    prisma.researchFinding.findMany({ where: { userId } }),
    prisma.source.findMany({ where: { userId } }),
    prisma.knowledgeNote.findMany({ where: { userId }, orderBy: { updatedAt: "desc" } }),
    prisma.noteConnection.findMany({
      where: { fromNote: { userId } },
    }),
    prisma.timelineEvent.findMany({ where: { userId }, orderBy: { startDate: "asc" } }),
    prisma.flashcard.findMany({ where: { userId }, orderBy: { dueAt: "asc" } }),
    prisma.reviewHistory.findMany({
      where: { flashcard: { userId } },
      orderBy: { reviewedAt: "desc" },
    }),
    prisma.quiz.findMany({ where: { userId } }),
    prisma.quizAttempt.findMany({ where: { userId } }),
    prisma.progressRecord.findMany({ where: { userId }, orderBy: { date: "asc" } }),
    prisma.xpLedger.findMany({ where: { userId }, orderBy: { createdAt: "desc" } }),
    prisma.userAchievement.findMany({
      where: { userId },
      include: { achievement: { select: { code: true, title: true } } },
    }),
    prisma.attachment.findMany({ where: { userId }, orderBy: { createdAt: "desc" } }),
  ]);

  return {
    version: BACKUP_VERSION,
    exportedAt: new Date().toISOString(),
    user,
    preferences,
    studyGoals,
    subjects,
    courses,
    modules,
    lessons,
    lessonActivities,
    lessonProgress,
    prophetProfiles,
    scheduleActivities,
    studySessions,
    researchProjects,
    researchQuestions,
    researchNotes,
    researchFindings,
    sources,
    knowledgeNotes,
    noteConnections,
    timelineEvents,
    flashcards,
    reviewHistory,
    quizzes,
    quizAttempts,
    progressRecords,
    xpLedger,
    userAchievements,
    attachments: attachments.map((item) => ({
      ...item,
      note: "File bytes are stored separately under .data/uploads or object storage; metadata only in backup.",
    })),
  };
}
