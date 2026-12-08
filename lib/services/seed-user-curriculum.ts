import type { PrismaClient } from "@prisma/client";
import { seedArabic } from "../../prisma/seed/arabic";
import { seedComparativeReligion } from "../../prisma/seed/comparative-religion";
import { seedDepartments } from "../../prisma/seed/departments";
import { seedHadith } from "../../prisma/seed/hadith";
import { seedIslamicHistory } from "../../prisma/seed/islamic-history";
import { seedProphets } from "../../prisma/seed/prophets";
import { seedQuran } from "../../prisma/seed/quran";
import { seedResearchProjects } from "../../prisma/seed/research-projects";
import { seedResources } from "../../prisma/seed/resources";
import { seedRoadmap2027 } from "../../prisma/seed/roadmap-2027";
import { seedSciencePhilosophy } from "../../prisma/seed/science-philosophy";
import { seedWorldHistory } from "../../prisma/seed/world-history";
import type { SeedCtx } from "../../prisma/seed/helpers";

/** Idempotent full curriculum clone for a single user (A–H + research + sources + 2027 notes). */
export async function seedUserCurriculum(
  prisma: PrismaClient,
  userId: string,
  options?: { log?: boolean },
) {
  const log = options?.log ? console.log : () => undefined;
  const ctx: SeedCtx = { prisma, userId };

  log("Seeding departments A–H…");
  const subjects = await seedDepartments(ctx);

  log("Seeding Arabic Academy…");
  await seedArabic(ctx, subjects.A.id);

  log("Seeding Quran Academy…");
  await seedQuran(ctx, subjects.B.id);

  log("Seeding Hadith Academy…");
  await seedHadith(ctx, subjects.C.id);

  log("Seeding Prophets & Messengers…");
  await seedProphets(ctx, subjects.D.id);

  log("Seeding Islamic History…");
  await seedIslamicHistory(ctx, subjects.E.id);

  log("Seeding World History…");
  await seedWorldHistory(ctx, subjects.F.id);

  log("Seeding Comparative Religion…");
  await seedComparativeReligion(ctx, subjects.G.id);

  log("Seeding Science & Philosophy…");
  await seedSciencePhilosophy(ctx, subjects.H.id);

  log("Seeding Research Laboratory projects…");
  await seedResearchProjects(ctx);

  log("Seeding resource catalog (Source)…");
  await seedResources(ctx);

  log("Seeding 2027 roadmap KnowledgeNotes…");
  await seedRoadmap2027(ctx);
}
