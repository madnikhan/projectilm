"use client";

import {
  deleteCourse,
  deleteLesson,
  deleteLessonActivity,
  deleteModule,
  deleteSubject,
} from "@/lib/actions/academy";
import { ConfirmDeleteButton } from "@/components/academy/confirm-delete-button";

export function DeleteSubjectButton({ id, name }: { id: string; name: string }) {
  return (
    <ConfirmDeleteButton
      confirmMessage={`Delete subject “${name}” and all nested courses/lessons?`}
      onDelete={async () => deleteSubject(id)}
      redirectTo="/academy"
    />
  );
}

export function DeleteCourseButton({
  id,
  name,
  subjectId,
}: {
  id: string;
  name: string;
  subjectId: string;
}) {
  return (
    <ConfirmDeleteButton
      confirmMessage={`Delete course “${name}” and all modules/lessons?`}
      onDelete={async () => deleteCourse(id)}
      redirectTo={`/academy/${subjectId}`}
    />
  );
}

export function DeleteModuleButton({
  id,
  name,
  courseId,
}: {
  id: string;
  name: string;
  courseId: string;
}) {
  return (
    <ConfirmDeleteButton
      confirmMessage={`Delete module “${name}” and all lessons?`}
      onDelete={async () => deleteModule(id)}
      redirectTo={`/academy/courses/${courseId}`}
    />
  );
}

export function DeleteLessonButton({
  id,
  name,
  moduleId,
}: {
  id: string;
  name: string;
  moduleId: string;
}) {
  return (
    <ConfirmDeleteButton
      confirmMessage={`Delete lesson “${name}”?`}
      onDelete={async () => deleteLesson(id)}
      redirectTo={`/academy/modules/${moduleId}`}
    />
  );
}

export function DeleteActivityButton({ id, title }: { id: string; title: string }) {
  return (
    <ConfirmDeleteButton
      label="Remove"
      confirmMessage={`Remove activity “${title}”?`}
      onDelete={async () => deleteLessonActivity(id)}
    />
  );
}
