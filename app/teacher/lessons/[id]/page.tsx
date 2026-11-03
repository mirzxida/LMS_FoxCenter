"use client";

import { useState, useEffect } from "react";
import { notFound } from "next/navigation";
import { TeacherLesson } from "@/lib/mock-data";
import { LessonConductForm } from "@/components/teacher/LessonConductForm";
import { Loader2 } from "lucide-react";

export default function LessonConductPage({
  params,
}: {
  params: { id: string };
}) {
  const lessonId = params.id;

  const [lesson, setLesson] = useState<TeacherLesson | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Load live data from Prisma API
  useEffect(() => {
    async function loadLesson() {
      try {
        const res = await fetch(`/api/lessons/${lessonId}`);
        const data = await res.json();
        if (data.success && data.lesson) {
          const l = data.lesson;
          // STRICT: loadedStudents must come strictly from Group_Members returned by API!
          const loadedStudents = Array.isArray(data.students)
            ? data.students.map((s: any) => ({
                studentId: s.studentId || s.id,
                fullName: s.fullName || "Ученик",
                gradeLevel: s.gradeLevel || 5,
                isPresent: Boolean(s.isPresent),
                scoreFoxes: Number(s.scoreFoxes) || 0,
                grade: s.grade || "",
                teacherComment: s.teacherComment || "",
              }))
            : [];

          setLesson({
            id: l.id,
            datetime: l.datetime,
            durationMinutes: l.durationMinutes || data.course?.durationMinutes || 60,
            classroomName: l.classroomName,
            teacherId: l.teacherId,
            teacherName: l.teacherName,
            groupId: l.groupId,
            groupName: l.groupName,
            courseId: l.courseId,
            courseTitle: l.courseTitle || data.course?.title,
            courseType: data.course?.type || "SS",
            rateSs: data.teacher?.rateSs,
            rateEnt: data.teacher?.rateEnt,
            gradeLevel: 5,
            status: l.status,
            unlockedByAdmin: Boolean(l.unlockedByAdmin),
            unlockExpiresAt: l.unlockExpiresAt,
            deadlineAt: l.deadlineAt,
            topic: l.topic || "",
            homeworkText: l.homeworkText || "",
            accruedSalary: l.accruedSalary || 1500,
            ratePerLesson: l.ratePerLessonSnapshot || 1500,
            students: loadedStudents,
          });
        }
      } catch (e) {
        console.error("Failed to load live lesson", e);
      } finally {
        setIsLoading(false);
      }
    }
    loadLesson();
  }, [lessonId]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface-bg">
        <div className="text-center space-y-3">
          <Loader2 className="w-8 h-8 animate-spin text-primary mx-auto" />
          <div className="text-sm font-bold text-slate-700">Загрузка данных урока...</div>
        </div>
      </div>
    );
  }

  if (!lesson) {
    return notFound();
  }

  // Save as draft to DB
  const handleSaveDraft = async (updated: TeacherLesson) => {
    setLesson(updated);
    try {
      await fetch(`/api/lessons/${lessonId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: "draft",
          topic: updated.topic,
          homeworkText: updated.homeworkText,
        }),
      });
    } catch (e) {
      console.error("Failed to save draft to DB", e);
    }
  };

  // Conduct & finalize to DB
  const handleSubmitConducted = async (updated: TeacherLesson) => {
    setLesson(updated);
    try {
      const res = await fetch(`/api/lessons/${lessonId}/conduct`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic: updated.topic,
          homeworkText: updated.homeworkText,
          accruedSalary: updated.accruedSalary,
          students: updated.students,
        }),
      });
      const data = await res.json();
      if (data.success && data.lesson) {
        setLesson((prev) =>
          prev
            ? {
                ...prev,
                status: "conducted",
                accruedSalary: data.lesson.accruedSalary,
                ratePerLesson: data.lesson.ratePerLessonSnapshot || data.lesson.accruedSalary,
              }
            : null
        );
      }
    } catch (e) {
      console.error("Failed to submit conducted lesson to DB", e);
    }
  };

  return (
    <LessonConductForm
      lesson={lesson}
      onSaveDraft={handleSaveDraft}
      onSubmitConducted={handleSubmitConducted}
    />
  );
}
