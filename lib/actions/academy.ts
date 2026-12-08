"use server";

import { Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { uniqueSlug } from "@/lib/slug";
import {
  courseInputSchema,
  lessonActivityInputSchema,
  lessonInputSchema,
  moduleInputSchema,
  prophetProfileInputSchema,
  reorderSchema,
  subjectInputSchema,
} from "@/lib/validations/academy";

export type ActionResult<T = undefined> =
  | { ok: true; data: T }
  | { ok: false; error: string };

function emptyToNull(value?: string | null) {
  if (value == null || value === "") return null;
  return value;
}

function parseList(value?: string | null) {
  if (!value) return [] as string[];
  return value
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);
}

async function revalidateAcademy(paths: string[] = []) {
  revalidatePath("/academy");
  for (const path of paths) revalidatePath(path);
}

export async function createSubject(input: unknown): Promise<ActionResult<{ id: string }>> {
  const user = await requireUser();
  const parsed = subjectInputSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Invalid subject data." };

  const slug = await uniqueSlug(parsed.data.name, async (candidate) => {
    const existing = await prisma.subject.findUnique({
      where: { userId_slug: { userId: user.id, slug: candidate } },
    });
    return !!existing;
  });

  const max = await prisma.subject.aggregate({
    where: { userId: user.id },
    _max: { sortOrder: true },
  });

  const subject = await prisma.subject.create({
    data: {
      userId: user.id,
      name: parsed.data.name,
      slug,
      description: emptyToNull(parsed.data.description),
      departmentCode: emptyToNull(parsed.data.departmentCode),
      icon: emptyToNull(parsed.data.icon),
      sortOrder: (max._max.sortOrder ?? -1) + 1,
    },
  });

  await revalidateAcademy([`/academy/${subject.id}`]);
  return { ok: true, data: { id: subject.id } };
}

export async function updateSubject(
  id: string,
  input: unknown,
): Promise<ActionResult> {
  const user = await requireUser();
  const parsed = subjectInputSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Invalid subject data." };

  const existing = await prisma.subject.findFirst({ where: { id, userId: user.id } });
  if (!existing) return { ok: false, error: "Subject not found." };

  await prisma.subject.update({
    where: { id },
    data: {
      name: parsed.data.name,
      description: emptyToNull(parsed.data.description),
      departmentCode: emptyToNull(parsed.data.departmentCode),
      icon: emptyToNull(parsed.data.icon),
    },
  });

  await revalidateAcademy([`/academy/${id}`]);
  return { ok: true, data: undefined };
}

export async function deleteSubject(id: string): Promise<ActionResult> {
  const user = await requireUser();
  const existing = await prisma.subject.findFirst({ where: { id, userId: user.id } });
  if (!existing) return { ok: false, error: "Subject not found." };

  await prisma.subject.delete({ where: { id } });
  await revalidateAcademy();
  return { ok: true, data: undefined };
}

export async function createCourse(input: unknown): Promise<ActionResult<{ id: string }>> {
  const user = await requireUser();
  const parsed = courseInputSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Invalid course data." };

  const subject = await prisma.subject.findFirst({
    where: { id: parsed.data.subjectId, userId: user.id },
  });
  if (!subject) return { ok: false, error: "Subject not found." };

  const slug = await uniqueSlug(parsed.data.name, async (candidate) => {
    const existing = await prisma.course.findUnique({
      where: {
        userId_subjectId_slug: {
          userId: user.id,
          subjectId: subject.id,
          slug: candidate,
        },
      },
    });
    return !!existing;
  });

  const max = await prisma.course.aggregate({
    where: { userId: user.id, subjectId: subject.id },
    _max: { sortOrder: true },
  });

  const course = await prisma.course.create({
    data: {
      userId: user.id,
      subjectId: subject.id,
      name: parsed.data.name,
      slug,
      description: emptyToNull(parsed.data.description),
      estimatedMinutes: parsed.data.estimatedMinutes ?? null,
      difficulty: parsed.data.difficulty ?? null,
      programmeTags: parsed.data.programmeTags ?? [],
      prerequisiteSlugs: parsed.data.prerequisiteSlugs ?? [],
      isSystem: false,
      sortOrder: (max._max.sortOrder ?? -1) + 1,
    },
  });

  await revalidateAcademy([`/academy/${subject.id}`, `/academy/courses/${course.id}`]);
  return { ok: true, data: { id: course.id } };
}

export async function updateCourse(id: string, input: unknown): Promise<ActionResult> {
  const user = await requireUser();
  const parsed = courseInputSchema.omit({ subjectId: true }).safeParse(input);
  if (!parsed.success) return { ok: false, error: "Invalid course data." };

  const existing = await prisma.course.findFirst({ where: { id, userId: user.id } });
  if (!existing) return { ok: false, error: "Course not found." };

  await prisma.course.update({
    where: { id },
    data: {
      name: parsed.data.name,
      description: emptyToNull(parsed.data.description),
      estimatedMinutes: parsed.data.estimatedMinutes ?? null,
      difficulty: parsed.data.difficulty ?? null,
      programmeTags: parsed.data.programmeTags ?? [],
      prerequisiteSlugs: parsed.data.prerequisiteSlugs ?? [],
    },
  });

  await revalidateAcademy([`/academy/courses/${id}`, `/academy/${existing.subjectId}`]);
  return { ok: true, data: undefined };
}

export async function deleteCourse(id: string): Promise<ActionResult> {
  const user = await requireUser();
  const existing = await prisma.course.findFirst({ where: { id, userId: user.id } });
  if (!existing) return { ok: false, error: "Course not found." };

  await prisma.course.delete({ where: { id } });
  await revalidateAcademy([`/academy/${existing.subjectId}`]);
  return { ok: true, data: undefined };
}

export async function createModule(input: unknown): Promise<ActionResult<{ id: string }>> {
  const user = await requireUser();
  const parsed = moduleInputSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Invalid module data." };

  const course = await prisma.course.findFirst({
    where: { id: parsed.data.courseId, userId: user.id },
  });
  if (!course) return { ok: false, error: "Course not found." };

  const slug = await uniqueSlug(parsed.data.name, async (candidate) => {
    const existing = await prisma.module.findUnique({
      where: {
        userId_courseId_slug: {
          userId: user.id,
          courseId: course.id,
          slug: candidate,
        },
      },
    });
    return !!existing;
  });

  const max = await prisma.module.aggregate({
    where: { userId: user.id, courseId: course.id },
    _max: { sortOrder: true },
  });

  const module = await prisma.module.create({
    data: {
      userId: user.id,
      courseId: course.id,
      name: parsed.data.name,
      slug,
      description: emptyToNull(parsed.data.description),
      sortOrder: (max._max.sortOrder ?? -1) + 1,
    },
  });

  await revalidateAcademy([`/academy/courses/${course.id}`, `/academy/modules/${module.id}`]);
  return { ok: true, data: { id: module.id } };
}

export async function updateModule(id: string, input: unknown): Promise<ActionResult> {
  const user = await requireUser();
  const parsed = moduleInputSchema.omit({ courseId: true }).safeParse(input);
  if (!parsed.success) return { ok: false, error: "Invalid module data." };

  const existing = await prisma.module.findFirst({ where: { id, userId: user.id } });
  if (!existing) return { ok: false, error: "Module not found." };

  await prisma.module.update({
    where: { id },
    data: {
      name: parsed.data.name,
      description: emptyToNull(parsed.data.description),
    },
  });

  await revalidateAcademy([`/academy/modules/${id}`, `/academy/courses/${existing.courseId}`]);
  return { ok: true, data: undefined };
}

export async function deleteModule(id: string): Promise<ActionResult> {
  const user = await requireUser();
  const existing = await prisma.module.findFirst({ where: { id, userId: user.id } });
  if (!existing) return { ok: false, error: "Module not found." };

  await prisma.module.delete({ where: { id } });
  await revalidateAcademy([`/academy/courses/${existing.courseId}`]);
  return { ok: true, data: undefined };
}

export async function createLesson(input: unknown): Promise<ActionResult<{ id: string }>> {
  const user = await requireUser();
  const parsed = lessonInputSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Invalid lesson data." };

  const module = await prisma.module.findFirst({
    where: { id: parsed.data.moduleId, userId: user.id },
  });
  if (!module) return { ok: false, error: "Module not found." };

  const slug = await uniqueSlug(parsed.data.name, async (candidate) => {
    const existing = await prisma.lesson.findUnique({
      where: {
        userId_moduleId_slug: {
          userId: user.id,
          moduleId: module.id,
          slug: candidate,
        },
      },
    });
    return !!existing;
  });

  const max = await prisma.lesson.aggregate({
    where: { userId: user.id, moduleId: module.id },
    _max: { sortOrder: true },
  });

  const lesson = await prisma.lesson.create({
    data: {
      userId: user.id,
      moduleId: module.id,
      name: parsed.data.name,
      slug,
      objectives: emptyToNull(parsed.data.objectives),
      estimatedMinutes: parsed.data.estimatedMinutes ?? null,
      difficulty: parsed.data.difficulty ?? null,
      content: parsed.data.content ?? undefined,
      isSystem: false,
      sortOrder: (max._max.sortOrder ?? -1) + 1,
      progress: {
        create: {
          userId: user.id,
          status: "NOT_STARTED",
        },
      },
    },
  });

  await revalidateAcademy([`/academy/modules/${module.id}`, `/academy/lessons/${lesson.id}`]);
  return { ok: true, data: { id: lesson.id } };
}

export async function updateLesson(id: string, input: unknown): Promise<ActionResult> {
  const user = await requireUser();
  const parsed = lessonInputSchema.omit({ moduleId: true }).safeParse(input);
  if (!parsed.success) return { ok: false, error: "Invalid lesson data." };

  const existing = await prisma.lesson.findFirst({ where: { id, userId: user.id } });
  if (!existing) return { ok: false, error: "Lesson not found." };

  const contentUpdate =
    parsed.data.content === undefined
      ? undefined
      : parsed.data.content === null
        ? Prisma.JsonNull
        : (parsed.data.content as Prisma.InputJsonValue);

  await prisma.lesson.update({
    where: { id },
    data: {
      name: parsed.data.name,
      objectives: emptyToNull(parsed.data.objectives),
      estimatedMinutes: parsed.data.estimatedMinutes ?? null,
      difficulty: parsed.data.difficulty ?? null,
      content: contentUpdate,
    },
  });

  await revalidateAcademy([`/academy/lessons/${id}`, `/academy/modules/${existing.moduleId}`]);
  return { ok: true, data: undefined };
}

export async function deleteLesson(id: string): Promise<ActionResult> {
  const user = await requireUser();
  const existing = await prisma.lesson.findFirst({ where: { id, userId: user.id } });
  if (!existing) return { ok: false, error: "Lesson not found." };

  await prisma.lesson.delete({ where: { id } });
  await revalidateAcademy([`/academy/modules/${existing.moduleId}`]);
  return { ok: true, data: undefined };
}

export async function createLessonActivity(
  input: unknown,
): Promise<ActionResult<{ id: string }>> {
  const user = await requireUser();
  const parsed = lessonActivityInputSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Invalid activity data." };

  const lesson = await prisma.lesson.findFirst({
    where: { id: parsed.data.lessonId, userId: user.id },
  });
  if (!lesson) return { ok: false, error: "Lesson not found." };

  const max = await prisma.lessonActivity.aggregate({
    where: { lessonId: lesson.id },
    _max: { sortOrder: true },
  });

  const activity = await prisma.lessonActivity.create({
    data: {
      userId: user.id,
      lessonId: lesson.id,
      title: parsed.data.title,
      type: parsed.data.type,
      estimatedMinutes: parsed.data.estimatedMinutes ?? null,
      isRequired: parsed.data.isRequired,
      sortOrder: (max._max.sortOrder ?? -1) + 1,
    },
  });

  await revalidateAcademy([`/academy/lessons/${lesson.id}`]);
  return { ok: true, data: { id: activity.id } };
}

export async function deleteLessonActivity(id: string): Promise<ActionResult> {
  const user = await requireUser();
  const existing = await prisma.lessonActivity.findFirst({
    where: { id, userId: user.id },
  });
  if (!existing) return { ok: false, error: "Activity not found." };

  await prisma.lessonActivity.delete({ where: { id } });
  await revalidateAcademy([`/academy/lessons/${existing.lessonId}`]);
  return { ok: true, data: undefined };
}

export async function setLessonProgressStatus(
  lessonId: string,
  status: "NOT_STARTED" | "IN_PROGRESS" | "COMPLETED",
): Promise<ActionResult> {
  const user = await requireUser();
  const lesson = await prisma.lesson.findFirst({ where: { id: lessonId, userId: user.id } });
  if (!lesson) return { ok: false, error: "Lesson not found." };

  const previous = await prisma.lessonProgress.findUnique({
    where: { userId_lessonId: { userId: user.id, lessonId } },
  });

  await prisma.lessonProgress.upsert({
    where: { userId_lessonId: { userId: user.id, lessonId } },
    create: {
      userId: user.id,
      lessonId,
      status,
      completedAt: status === "COMPLETED" ? new Date() : null,
    },
    update: {
      status,
      completedAt: status === "COMPLETED" ? new Date() : null,
    },
  });

  if (status === "COMPLETED" && previous?.status !== "COMPLETED") {
    const { grantXp, refreshUserStreak, upsertDailyProgress } = await import(
      "@/lib/gamification/grant"
    );
    await grantXp({
      userId: user.id,
      reason: "LESSON_COMPLETED",
      refType: "lesson",
      refId: lessonId,
    });
    await upsertDailyProgress(user.id, new Date(), 0, 1);
    await refreshUserStreak(user.id);
  }

  await revalidateAcademy([
    `/academy/lessons/${lessonId}`,
    `/academy/modules/${lesson.moduleId}`,
  ]);
  revalidatePath("/");
  revalidatePath("/analytics");
  return { ok: true, data: undefined };
}

export async function reorderSubjects(input: unknown): Promise<ActionResult> {
  const user = await requireUser();
  const parsed = reorderSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Invalid reorder payload." };

  const owned = await prisma.subject.findMany({
    where: { userId: user.id, id: { in: parsed.data.ids } },
    select: { id: true },
  });
  if (owned.length !== parsed.data.ids.length) {
    return { ok: false, error: "One or more subjects were not found." };
  }

  await prisma.$transaction(
    parsed.data.ids.map((id, index) =>
      prisma.subject.update({ where: { id }, data: { sortOrder: index } }),
    ),
  );

  await revalidateAcademy();
  return { ok: true, data: undefined };
}

export async function updateProphetProfile(
  id: string,
  input: unknown,
): Promise<ActionResult> {
  const user = await requireUser();
  const parsed = prophetProfileInputSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Invalid prophet profile data." };

  const existing = await prisma.prophetProfile.findFirst({
    where: { id, userId: user.id },
  });
  if (!existing) return { ok: false, error: "Prophet profile not found." };

  await prisma.prophetProfile.update({
    where: { id },
    data: {
      name: parsed.data.name,
      quranicReferences: emptyToNull(parsed.data.quranicReferences),
      hadithReferences: emptyToNull(parsed.data.hadithReferences),
      tafsirReferences: emptyToNull(parsed.data.tafsirReferences),
      historicalContext: emptyToNull(parsed.data.historicalContext),
      researchQuestions: emptyToNull(parsed.data.researchQuestions),
      notes: emptyToNull(parsed.data.notes),
      relatedLocations: parseList(parsed.data.relatedLocations),
      relatedCivilisations: parseList(parsed.data.relatedCivilisations),
    },
  });

  await revalidateAcademy([`/academy/prophets/${id}`]);
  return { ok: true, data: undefined };
}
