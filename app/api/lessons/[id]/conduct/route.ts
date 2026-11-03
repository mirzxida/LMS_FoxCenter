import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { calculateLessonSalary } from "@/lib/utils";

export async function POST(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const body = await req.json();
    const { topic, homeworkText, students, accruedSalary } = body;

    const lesson = await prisma.lesson.findUnique({ where: { id: params.id } });
    if (!lesson) {
      return NextResponse.json({ success: false, error: "Lesson not found" }, { status: 404 });
    }

    // Lookup course and teacher to calculate exact proportional salary
    let course = lesson.courseId ? await prisma.course.findUnique({ where: { id: lesson.courseId } }) : null;
    if (!course && lesson.courseTitle) {
      const allCourses = await prisma.course.findMany();
      course = allCourses.find((c) => c.title.toLowerCase() === lesson.courseTitle.toLowerCase()) || null;
    }

    let teacher = lesson.teacherId ? await prisma.teacherProfile.findUnique({ where: { id: lesson.teacherId } }) : null;
    if (!teacher && lesson.teacherName) {
      const allTeachers = await prisma.teacherProfile.findMany();
      teacher = allTeachers.find((t) => t.fullName.toLowerCase() === lesson.teacherName.toLowerCase()) || null;
    }

    const determinedCourseType = course?.type || (lesson.courseTitle?.includes("ЕНТ") ? "ENT" : "SS");
    const actualDurationMinutes = lesson.durationMinutes || course?.durationMinutes || (determinedCourseType === "ENT" ? 45 : 60);

    const computedSalary = calculateLessonSalary({
      courseType: determinedCourseType,
      durationMinutes: actualDurationMinutes,
      rateSs: teacher?.rateSs,
      rateEnt: teacher?.rateEnt,
      fallbackRate: lesson.ratePerLessonSnapshot || teacher?.ratePerLesson || (determinedCourseType === "ENT" ? 2200 : 1800),
    });

    const finalAccruedSalary = computedSalary;

    // 1. Update lesson status to 'conducted'
    const updatedLesson = await prisma.lesson.update({
      where: { id: params.id },
      data: {
        status: "conducted",
        topic: topic || lesson.topic,
        homeworkText: homeworkText || lesson.homeworkText,
        accruedSalary: finalAccruedSalary,
        ratePerLessonSnapshot: finalAccruedSalary,
        conductedAt: new Date().toISOString(),
      },
    });

    // 2. Process student attendances and foxes rewards
    if (Array.isArray(students)) {
      for (const st of students) {
        // Record attendance
        await prisma.lessonAttendance.upsert({
          where: {
            lessonId_studentId: {
              lessonId: lesson.id,
              studentId: st.studentId,
            },
          },
          create: {
            lessonId: lesson.id,
            studentId: st.studentId,
            studentName: st.fullName,
            isPresent: Boolean(st.isPresent),
            scoreFoxes: st.isPresent ? Number(st.scoreFoxes) || 0 : 0,
            grade: st.isPresent ? st.grade : "",
            teacherComment: st.isPresent ? st.teacherComment : "",
          },
          update: {
            isPresent: Boolean(st.isPresent),
            scoreFoxes: st.isPresent ? Number(st.scoreFoxes) || 0 : 0,
            grade: st.isPresent ? st.grade : "",
            teacherComment: st.isPresent ? st.teacherComment : "",
          },
        });

        // If present and scored foxes, credit student's confirmed balance
        if (st.isPresent && st.scoreFoxes > 0) {
          const studentProfile = await prisma.student.findUnique({ where: { id: st.studentId } });
          if (studentProfile) {
            const newBalance = studentProfile.foxesBalance + Number(st.scoreFoxes);
            await prisma.student.update({
              where: { id: studentProfile.id },
              data: { foxesBalance: newBalance },
            });

            await prisma.foxesLedger.create({
              data: {
                studentId: studentProfile.id,
                amount: Number(st.scoreFoxes),
                type: "lesson_reward",
                description: `Начисление за урок: ${updatedLesson.topic || "Олимпиадное занятие"}`,
                balanceAfter: newBalance,
              },
            });
          }
        }
      }
    }

    return NextResponse.json({ success: true, lesson: updatedLesson });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
