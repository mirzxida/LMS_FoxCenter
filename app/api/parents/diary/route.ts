import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    const userId = (session?.user as { id?: string })?.id;

    const allStudents = await prisma.student.findMany();
    const allRelations = await prisma.parentStudentRelation.findMany();
    const allLessons = await prisma.lesson.findMany();
    const allAttendances = await prisma.lessonAttendance.findMany();
    const allHwSubmissions = await prisma.homeworkSubmission.findMany();
    const allGroupMembers = await prisma.groupMember.findMany();

    // Identify which students belong to the logged-in parent
    let targetStudents = allStudents;
    if (userId) {
      const myRelations = allRelations.filter((r) => r.parentUserId === userId);
      if (myRelations.length > 0) {
        const studentUserIds = myRelations.map((r) => r.studentUserId);
        const filtered = allStudents.filter((s) => studentUserIds.includes(s.userId));
        if (filtered.length > 0) {
          targetStudents = filtered;
        }
      }
    }

    const childrenData = targetStudents.map((child) => {
      // 1. Real Electronic Diary: lessons child attended
      const childAttendances = allAttendances.filter(
        (a) => a.studentId === child.id && a.isPresent
      );

      const diary = childAttendances
        .map((a) => {
          const lesson = allLessons.find((l) => l.id === a.lessonId);
          if (!lesson) return null;

          const dateObj = new Date(lesson.datetime);
          const dateStr = !isNaN(dateObj.getTime())
            ? dateObj.toLocaleDateString("ru-RU", { day: "numeric", month: "long" })
            : "Недавно";

          return {
            id: a.id,
            date: dateStr,
            datetime: lesson.datetime,
            courseTitle: lesson.courseTitle || "Занятие",
            teacherName: lesson.teacherName || "Преподаватель",
            classroomName: lesson.classroomName || "Кабинет",
            topic: lesson.topic || "Олимпиадное занятие",
            isPresent: true,
            scoreFoxes: a.scoreFoxes || 0,
            grade: a.grade || "",
            teacherComment: a.teacherComment || "",
          };
        })
        .filter((d): d is NonNullable<typeof d> => d !== null)
        .sort((a, b) => new Date(b.datetime).getTime() - new Date(a.datetime).getTime());

      // 2. Real Homeworks
      const myGroupIds = allGroupMembers
        .filter((gm) => gm.studentId === child.id)
        .map((gm) => gm.groupId);

      const hwLessons = allLessons.filter(
        (l) => myGroupIds.includes(l.groupId) && l.homeworkText && l.homeworkText.trim()
      );

      const mySubmissions = allHwSubmissions.filter((s) => s.studentId === child.id);

      const homeworks: any[] = hwLessons.map((l) => {
        const sub = mySubmissions.find((s) => s.lessonId === l.id);
        return {
          id: sub?.id || `hw-${l.id}`,
          lessonId: l.id,
          courseTitle: l.courseTitle || "Курс",
          teacherName: l.teacherName || "Преподаватель",
          deadlineDate: "К следующему уроку",
          topic: l.topic || "Домашнее задание",
          taskText: l.homeworkText || "",
          status: sub?.status || "not_submitted",
          submittedAt: sub?.submittedAt ? "Отправлено" : undefined,
          submissionText: sub?.submissionText || undefined,
          fileUrl: sub?.fileUrl || undefined,
          fileName: sub?.fileName || undefined,
          score: sub?.score !== undefined && sub?.score !== null ? sub.score : undefined,
          teacherFeedback: sub?.teacherFeedback || undefined,
        };
      });

      // Also append submissions if any lesson wasn't caught
      for (const sub of mySubmissions) {
        if (!homeworks.some((h) => h.id === sub.id || h.lessonId === sub.lessonId)) {
          const l = allLessons.find((les) => les.id === sub.lessonId);
          homeworks.push({
            id: sub.id,
            lessonId: sub.lessonId,
            courseTitle: l?.courseTitle || "Занятие",
            teacherName: l?.teacherName || "Преподаватель",
            deadlineDate: "К следующему уроку",
            topic: l?.topic || "Домашнее задание",
            taskText: l?.homeworkText || "Решение задач",
            status: sub.status,
            submissionText: sub.submissionText || undefined,
            fileUrl: sub.fileUrl || undefined,
            fileName: sub.fileName || undefined,
            score: sub.score !== undefined && sub.score !== null ? sub.score : undefined,
            teacherFeedback: sub.teacherFeedback || undefined,
          });
        }
      }

      const initials = child.fullName
        .split(" ")
        .filter(Boolean)
        .map((w) => w[0])
        .slice(0, 2)
        .join("")
        .toUpperCase();

      return {
        id: child.id,
        fullName: child.fullName,
        gradeLevel: child.gradeLevel,
        avatarInitials: initials || "УЧ",
        paymentStatus: child.paymentStatus,
        nextPaymentDate: "10 ноября 2026",
        foxesBalance: child.foxesBalance,
        foxesHeld: child.foxesHeld || 0,
        attendanceRate: diary.length > 0 ? 100 : 0,
        scheduleToday: [],
        homeworks,
        diary,
      };
    });

    return NextResponse.json({ success: true, children: childrenData });
  } catch (error: any) {
    console.error("Error in /api/parents/diary:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
