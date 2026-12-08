import type { DifficultyLevel, LessonActivityType, PrismaClient } from "@prisma/client";
import { slugify } from "../../lib/slug";

export type SeedCtx = {
  prisma: PrismaClient;
  userId: string;
};

export type LessonSpec = {
  name: string;
  objectives: string[];
  outline: string[];
  estimatedMinutes?: number;
  difficulty?: DifficultyLevel;
  furtherResearch?: boolean;
  activities?: Array<{
    title: string;
    type?: LessonActivityType;
    estimatedMinutes?: number;
  }>;
};

export type ModuleSpec = {
  name: string;
  description?: string;
  lessons: LessonSpec[];
};

export type CourseSpec = {
  name: string;
  slug?: string;
  description: string;
  difficulty?: DifficultyLevel;
  estimatedMinutes?: number;
  programmeTags?: string[];
  prerequisiteSlugs?: string[];
  modules: ModuleSpec[];
};

function para(text: string) {
  return {
    type: "paragraph",
    content: text ? [{ type: "text", text }] : [],
  };
}

function heading(text: string) {
  return {
    type: "heading",
    attrs: { level: 2 },
    content: [{ type: "text", text }],
  };
}

export function lessonContentDoc(args: {
  outline: string[];
  furtherResearch?: boolean;
}) {
  const nodes = [
    heading("Lesson outline"),
    ...args.outline.map((line) => para(`• ${line}`)),
  ];
  if (args.furtherResearch) {
    nodes.push(
      heading("Honesty note"),
      para(
        "Detailed exposition for this lesson requires further research by the learner. Do not treat this outline as a complete academic treatment. Prefer primary sources and recognised scholarship; never invent citations.",
      ),
    );
  }
  return { type: "doc", content: nodes };
}

export async function upsertSubject(
  ctx: SeedCtx,
  args: {
    name: string;
    departmentCode: string;
    description: string;
    icon: string;
    sortOrder: number;
  },
) {
  const slug = slugify(args.name);
  return ctx.prisma.subject.upsert({
    where: { userId_slug: { userId: ctx.userId, slug } },
    create: {
      userId: ctx.userId,
      name: args.name,
      slug,
      description: args.description,
      departmentCode: args.departmentCode,
      icon: args.icon,
      sortOrder: args.sortOrder,
      isSystem: true,
    },
    update: {
      name: args.name,
      description: args.description,
      departmentCode: args.departmentCode,
      icon: args.icon,
      sortOrder: args.sortOrder,
      isSystem: true,
    },
  });
}

export async function upsertCourseTree(
  ctx: SeedCtx,
  subjectId: string,
  course: CourseSpec,
  sortOrder: number,
) {
  const courseSlug = course.slug ?? slugify(course.name);
  const estimatedFromLessons = course.modules.reduce(
    (sum, mod) =>
      sum +
      mod.lessons.reduce((s, lesson) => s + (lesson.estimatedMinutes ?? 25), 0),
    0,
  );

  const dbCourse = await ctx.prisma.course.upsert({
    where: {
      userId_subjectId_slug: {
        userId: ctx.userId,
        subjectId,
        slug: courseSlug,
      },
    },
    create: {
      userId: ctx.userId,
      subjectId,
      name: course.name,
      slug: courseSlug,
      description: course.description,
      sortOrder,
      estimatedMinutes: course.estimatedMinutes ?? estimatedFromLessons,
      difficulty: course.difficulty ?? null,
      programmeTags: course.programmeTags ?? [],
      prerequisiteSlugs: course.prerequisiteSlugs ?? [],
      isSystem: true,
    },
    update: {
      name: course.name,
      description: course.description,
      sortOrder,
      estimatedMinutes: course.estimatedMinutes ?? estimatedFromLessons,
      difficulty: course.difficulty ?? null,
      programmeTags: course.programmeTags ?? [],
      prerequisiteSlugs: course.prerequisiteSlugs ?? [],
      isSystem: true,
    },
  });

  for (const [mIndex, mod] of course.modules.entries()) {
    const moduleSlug = slugify(mod.name);
    const dbModule = await ctx.prisma.module.upsert({
      where: {
        userId_courseId_slug: {
          userId: ctx.userId,
          courseId: dbCourse.id,
          slug: moduleSlug,
        },
      },
      create: {
        userId: ctx.userId,
        courseId: dbCourse.id,
        name: mod.name,
        slug: moduleSlug,
        description: mod.description ?? null,
        sortOrder: mIndex,
        isSystem: true,
      },
      update: {
        name: mod.name,
        description: mod.description ?? null,
        sortOrder: mIndex,
        isSystem: true,
      },
    });

    for (const [lIndex, lesson] of mod.lessons.entries()) {
      const lessonSlug = slugify(lesson.name);
      const content = lessonContentDoc({
        outline: lesson.outline,
        furtherResearch: lesson.furtherResearch ?? true,
      });
      const dbLesson = await ctx.prisma.lesson.upsert({
        where: {
          userId_moduleId_slug: {
            userId: ctx.userId,
            moduleId: dbModule.id,
            slug: lessonSlug,
          },
        },
        create: {
          userId: ctx.userId,
          moduleId: dbModule.id,
          name: lesson.name,
          slug: lessonSlug,
          objectives: lesson.objectives.join("\n"),
          content,
          estimatedMinutes: lesson.estimatedMinutes ?? 25,
          difficulty: lesson.difficulty ?? course.difficulty ?? null,
          sortOrder: lIndex,
          isSystem: true,
        },
        update: {
          name: lesson.name,
          objectives: lesson.objectives.join("\n"),
          content,
          estimatedMinutes: lesson.estimatedMinutes ?? 25,
          difficulty: lesson.difficulty ?? course.difficulty ?? null,
          sortOrder: lIndex,
          isSystem: true,
        },
      });

      const activities = lesson.activities ?? [
        {
          title: "Guided reading / notes",
          type: "READING" as const,
          estimatedMinutes: 15,
        },
        {
          title: "Practice or reflection exercise",
          type: "EXERCISE" as const,
          estimatedMinutes: 10,
        },
      ];

      for (const [aIndex, activity] of activities.entries()) {
        const existing = await ctx.prisma.lessonActivity.findFirst({
          where: {
            userId: ctx.userId,
            lessonId: dbLesson.id,
            title: activity.title,
          },
        });
        if (existing) {
          await ctx.prisma.lessonActivity.update({
            where: { id: existing.id },
            data: {
              type: activity.type ?? "CUSTOM",
              estimatedMinutes: activity.estimatedMinutes ?? 10,
              sortOrder: aIndex,
              isRequired: true,
            },
          });
        } else {
          await ctx.prisma.lessonActivity.create({
            data: {
              userId: ctx.userId,
              lessonId: dbLesson.id,
              title: activity.title,
              type: activity.type ?? "CUSTOM",
              estimatedMinutes: activity.estimatedMinutes ?? 10,
              sortOrder: aIndex,
              isRequired: true,
            },
          });
        }
      }
    }
  }

  return dbCourse;
}

export function topicLessons(
  topics: string[],
  opts?: {
    difficulty?: DifficultyLevel;
    estimatedMinutes?: number;
    prefix?: string;
  },
): LessonSpec[] {
  return topics.map((topic) => ({
    name: topic,
    objectives: [
      `Explain the core idea of “${topic}” in your own words.`,
      `Identify at least two reliable resources to deepen study of “${topic}”.`,
      `Note what is established vs what remains uncertain or requires further research.`,
    ],
    outline: [
      `Study focus: ${topic}.`,
      opts?.prefix ? opts.prefix : "Work from recognised textbooks or primary sources.",
      "Capture vocabulary, definitions, and open questions in your notes.",
      "Complete the practice activity before marking the lesson complete.",
    ],
    estimatedMinutes: opts?.estimatedMinutes ?? 30,
    difficulty: opts?.difficulty,
    furtherResearch: true,
  }));
}

export function singleModuleCourse(
  name: string,
  description: string,
  topics: string[],
  opts?: {
    difficulty?: DifficultyLevel;
    programmeTags?: string[];
    prerequisiteSlugs?: string[];
    moduleName?: string;
  },
): CourseSpec {
  return {
    name,
    description,
    difficulty: opts?.difficulty ?? "BEGINNER",
    programmeTags: opts?.programmeTags,
    prerequisiteSlugs: opts?.prerequisiteSlugs,
    modules: [
      {
        name: opts?.moduleName ?? "Core",
        description: `Core lessons for ${name}.`,
        lessons: topicLessons(topics, { difficulty: opts?.difficulty }),
      },
    ],
  };
}
