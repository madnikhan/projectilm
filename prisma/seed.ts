import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { seedArabic } from "./seed/arabic";
import { seedComparativeReligion } from "./seed/comparative-religion";
import { seedDepartments } from "./seed/departments";
import { seedHadith } from "./seed/hadith";
import { seedIslamicHistory } from "./seed/islamic-history";
import { seedProphets } from "./seed/prophets";
import { seedQuran } from "./seed/quran";
import { seedResearchProjects } from "./seed/research-projects";
import { seedResources } from "./seed/resources";
import { seedRoadmap2027 } from "./seed/roadmap-2027";
import { seedSciencePhilosophy } from "./seed/science-philosophy";
import { seedWorldHistory } from "./seed/world-history";
import type { SeedCtx } from "./seed/helpers";

const prisma = new PrismaClient();

const ACHIEVEMENTS = [
  {
    code: "FIRST_LESSON",
    title: "First Lesson",
    description: "Complete your first lesson.",
    icon: "BookCheck",
    xpReward: 50,
  },
  {
    code: "FIRST_REVIEW",
    title: "First Review",
    description: "Complete your first flashcard review.",
    icon: "Repeat",
    xpReward: 25,
  },
  {
    code: "FIRST_QUIZ_PASS",
    title: "Quiz Pass",
    description: "Pass a quiz with at least 70%.",
    icon: "BadgeCheck",
    xpReward: 40,
  },
  {
    code: "WEEK_STREAK",
    title: "Seven-Day Streak",
    description: "Study on seven consecutive days.",
    icon: "Flame",
    xpReward: 100,
  },
  {
    code: "RESEARCH_START",
    title: "Researcher",
    description: "Move a research project into an active research status.",
    icon: "FlaskConical",
    xpReward: 75,
  },
] as const;

async function main() {
  const email = process.env.DEMO_USER_EMAIL ?? "learner@ilmacademy.local";
  const password = process.env.DEMO_USER_PASSWORD ?? "ilm-academy-2027";
  const name = process.env.DEMO_USER_NAME ?? "John";
  const passwordHash = await bcrypt.hash(password, 12);

  const user = await prisma.user.upsert({
    where: { email },
    update: {
      name,
      passwordHash,
    },
    create: {
      email,
      name,
      passwordHash,
      preferences: {
        create: {
          timezone: "Europe/London",
          programmeStartDate: new Date("2027-01-01"),
          restDayOfWeek: 5,
        },
      },
      studyGoals: {
        create: {
          dailyTargetMinutes: 180,
          weeklyTargetMinutes: 1080,
          studyDaysMask: 62,
        },
      },
    },
    include: { preferences: true, studyGoals: true },
  });

  if (!user.preferences) {
    await prisma.userPreferences.create({
      data: {
        userId: user.id,
        programmeStartDate: new Date("2027-01-01"),
      },
    });
  }
  if (!user.studyGoals) {
    await prisma.studyGoals.create({
      data: { userId: user.id },
    });
  }

  const ctx: SeedCtx = { prisma, userId: user.id };

  console.log("Seeding departments A–H…");
  const subjects = await seedDepartments(ctx);

  console.log("Seeding Arabic Academy…");
  await seedArabic(ctx, subjects.A.id);

  console.log("Seeding Quran Academy…");
  await seedQuran(ctx, subjects.B.id);

  console.log("Seeding Hadith Academy…");
  await seedHadith(ctx, subjects.C.id);

  console.log("Seeding Prophets & Messengers…");
  await seedProphets(ctx, subjects.D.id);

  console.log("Seeding Islamic History…");
  await seedIslamicHistory(ctx, subjects.E.id);

  console.log("Seeding World History…");
  await seedWorldHistory(ctx, subjects.F.id);

  console.log("Seeding Comparative Religion…");
  await seedComparativeReligion(ctx, subjects.G.id);

  console.log("Seeding Science & Philosophy…");
  await seedSciencePhilosophy(ctx, subjects.H.id);

  console.log("Seeding Research Laboratory projects…");
  await seedResearchProjects(ctx);

  console.log("Seeding resource catalog (Source)…");
  await seedResources(ctx);

  console.log("Seeding 2027 roadmap KnowledgeNotes…");
  await seedRoadmap2027(ctx);

  for (const achievement of ACHIEVEMENTS) {
    await prisma.achievement.upsert({
      where: { code: achievement.code },
      update: {
        title: achievement.title,
        description: achievement.description,
        icon: achievement.icon,
        xpReward: achievement.xpReward,
      },
      create: achievement,
    });
  }

  const [subjectsCount, courses, modules, lessons, projects, sources, notes] =
    await Promise.all([
      prisma.subject.count({ where: { userId: user.id } }),
      prisma.course.count({ where: { userId: user.id, isSystem: true } }),
      prisma.module.count({ where: { userId: user.id, isSystem: true } }),
      prisma.lesson.count({ where: { userId: user.id, isSystem: true } }),
      prisma.researchProject.count({ where: { userId: user.id } }),
      prisma.source.count({ where: { userId: user.id } }),
      prisma.knowledgeNote.count({
        where: { userId: user.id, folderPath: "Programme/2027" },
      }),
    ]);

  console.log(
    `Seeded demo user ${email}: ${subjectsCount} subjects, ${courses} system courses, ${modules} modules, ${lessons} lessons, ${projects} research projects, ${sources} sources, ${notes} roadmap notes.`,
  );
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
