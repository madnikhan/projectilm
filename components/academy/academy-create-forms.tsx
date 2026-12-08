"use client";

import {
  createCourse,
  createLesson,
  createLessonActivity,
  createModule,
  createSubject,
} from "@/lib/actions/academy";
import { CreateEntityForm } from "@/components/academy/create-entity-form";

export function CreateSubjectForm() {
  return (
    <CreateEntityForm
      title="Subject"
      fields={[
        { name: "name", label: "Name", required: true, placeholder: "e.g. Arabic Academy" },
        { name: "description", label: "Description", type: "textarea" },
        { name: "departmentCode", label: "Department code", placeholder: "A–H optional" },
      ]}
      onSubmit={async (values) => createSubject(values)}
      redirectTo={(id) => `/academy/${id}`}
    />
  );
}

export function CreateCourseForm({ subjectId }: { subjectId: string }) {
  return (
    <CreateEntityForm
      title="Course"
      hidden={{ subjectId }}
      fields={[
        { name: "name", label: "Name", required: true },
        { name: "description", label: "Description", type: "textarea" },
        { name: "estimatedMinutes", label: "Estimated minutes", type: "number" },
      ]}
      onSubmit={async (values) =>
        createCourse({
          ...values,
          estimatedMinutes:
            values.estimatedMinutes === "" ? null : Number(values.estimatedMinutes),
        })
      }
      redirectTo={(id) => `/academy/courses/${id}`}
    />
  );
}

export function CreateModuleForm({ courseId }: { courseId: string }) {
  return (
    <CreateEntityForm
      title="Module"
      hidden={{ courseId }}
      fields={[
        { name: "name", label: "Name", required: true },
        { name: "description", label: "Description", type: "textarea" },
      ]}
      onSubmit={async (values) => createModule(values)}
      redirectTo={(id) => `/academy/modules/${id}`}
    />
  );
}

export function CreateLessonForm({ moduleId }: { moduleId: string }) {
  return (
    <CreateEntityForm
      title="Lesson"
      hidden={{ moduleId }}
      fields={[
        { name: "name", label: "Name", required: true },
        { name: "objectives", label: "Objectives", type: "textarea" },
        { name: "estimatedMinutes", label: "Estimated minutes", type: "number" },
      ]}
      onSubmit={async (values) =>
        createLesson({
          ...values,
          estimatedMinutes:
            values.estimatedMinutes === "" ? null : Number(values.estimatedMinutes),
        })
      }
      redirectTo={(id) => `/academy/lessons/${id}`}
    />
  );
}

export function CreateActivityForm({ lessonId }: { lessonId: string }) {
  return (
    <CreateEntityForm
      title="Activity"
      hidden={{ lessonId }}
      fields={[
        { name: "title", label: "Title", required: true },
        {
          name: "type",
          label: "Type (READING, EXERCISE, QUIZ_LINK, VOCABULARY, CUSTOM)",
          placeholder: "CUSTOM",
        },
      ]}
      onSubmit={async (values) =>
        createLessonActivity({
          lessonId: values.lessonId,
          title: values.title,
          type: values.type || "CUSTOM",
        })
      }
    />
  );
}
