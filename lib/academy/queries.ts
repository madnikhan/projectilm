import { prisma } from "@/lib/db";
import { summarizeProgress } from "@/lib/services/progress";

export async function listSubjects(userId: string) {
  const subjects = await prisma.subject.findMany({
    where: { userId },
    orderBy: { sortOrder: "asc" },
    include: {
      courses: {
        orderBy: { sortOrder: "asc" },
        include: {
          modules: {
            include: {
              lessons: {
                include: {
                  progress: {
                    where: { userId },
                    take: 1,
                  },
                },
              },
            },
          },
        },
      },
      _count: { select: { courses: true, prophetProfiles: true } },
    },
  });

  return subjects.map((subject) => {
    const statuses = subject.courses.flatMap((course) =>
      course.modules.flatMap((module) =>
        module.lessons.map((lesson) => lesson.progress[0]?.status),
      ),
    );
    return {
      ...subject,
      progress: summarizeProgress(statuses),
    };
  });
}

export async function getSubject(userId: string, subjectId: string) {
  const subject = await prisma.subject.findFirst({
    where: { id: subjectId, userId },
    include: {
      courses: {
        orderBy: { sortOrder: "asc" },
        include: {
          modules: {
            include: {
              lessons: {
                include: {
                  progress: { where: { userId }, take: 1 },
                },
              },
            },
          },
          _count: { select: { modules: true } },
        },
      },
      prophetProfiles: {
        orderBy: { sortOrder: "asc" },
      },
    },
  });

  if (!subject) return null;

  const courses = subject.courses.map((course) => {
    const statuses = course.modules.flatMap((module) =>
      module.lessons.map((lesson) => lesson.progress[0]?.status),
    );
    return { ...course, progress: summarizeProgress(statuses) };
  });

  return { ...subject, courses };
}

export async function getCourse(userId: string, courseId: string) {
  const course = await prisma.course.findFirst({
    where: { id: courseId, userId },
    include: {
      subject: true,
      modules: {
        orderBy: { sortOrder: "asc" },
        include: {
          lessons: {
            orderBy: { sortOrder: "asc" },
            include: {
              progress: { where: { userId }, take: 1 },
            },
          },
        },
      },
    },
  });

  if (!course) return null;

  const modules = course.modules.map((module) => ({
    ...module,
    progress: summarizeProgress(module.lessons.map((lesson) => lesson.progress[0]?.status)),
  }));

  return {
    ...course,
    modules,
    progress: summarizeProgress(
      modules.flatMap((module) => module.lessons.map((lesson) => lesson.progress[0]?.status)),
    ),
  };
}

export async function getModule(userId: string, moduleId: string) {
  return prisma.module.findFirst({
    where: { id: moduleId, userId },
    include: {
      course: { include: { subject: true } },
      lessons: {
        orderBy: { sortOrder: "asc" },
        include: {
          progress: { where: { userId }, take: 1 },
          _count: { select: { activities: true } },
        },
      },
    },
  });
}

export async function getLesson(userId: string, lessonId: string) {
  return prisma.lesson.findFirst({
    where: { id: lessonId, userId },
    include: {
      module: {
        include: {
          course: { include: { subject: true } },
        },
      },
      activities: { orderBy: { sortOrder: "asc" } },
      progress: { where: { userId }, take: 1 },
    },
  });
}

export async function getProphetProfile(userId: string, id: string) {
  return prisma.prophetProfile.findFirst({
    where: { id, userId },
    include: { subject: true },
  });
}
