import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const lesson = await prisma.lesson.findUnique({ where: { id: params.id } });
    if (!lesson) {
      return NextResponse.json({ success: false, error: "Lesson not found" }, { status: 404 });
    }

    // 1. Members strictly belonging to lesson.groupId in Group_Members
    const groupMembers = lesson.groupId
      ? await prisma.groupMember.findMany({ where: { groupId: lesson.groupId } })
      : [];

    const allStudents = await prisma.student.findMany();
    const attendances = await prisma.lessonAttendance.findMany({
      where: { lessonId: lesson.id },
    });

    // 2. Strict mapping: ONLY students present in Group_Members
    const students = groupMembers
      .map((gm) => {
        const student = allStudents.find((s) => s.id === gm.studentId);
        if (!student) return null;
        const att = attendances.find((a) => a.studentId === student.id);
        return {
          id: student.id,
          studentId: student.id,
          fullName: student.fullName,
          gradeLevel: student.gradeLevel,
          isPresent: att ? Boolean(att.isPresent) : false,
          scoreFoxes: att ? Number(att.scoreFoxes) || 0 : 0,
          grade: att?.grade || "",
          teacherComment: att?.teacherComment || "",
        };
      })
      .filter((s): s is NonNullable<typeof s> => s !== null);

    let course = lesson.courseId ? await prisma.course.findUnique({ where: { id: lesson.courseId } }) : null;
    if (!course && lesson.courseTitle) {
      const courses = await prisma.course.findMany();
      course = courses.find((c) => c.title.toLowerCase() === lesson.courseTitle.toLowerCase()) || null;
    }

    let teacher = lesson.teacherId ? await prisma.teacherProfile.findUnique({ where: { id: lesson.teacherId } }) : null;
    if (!teacher && lesson.teacherName) {
      const teachers = await prisma.teacherProfile.findMany();
      teacher = teachers.find((t) => t.fullName.toLowerCase() === lesson.teacherName.toLowerCase()) || null;
    }

    return NextResponse.json({ success: true, lesson, attendances, students, course, teacher });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function PATCH(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const body = await req.json();

    const updated = await prisma.lesson.update({
      where: { id: params.id },
      data: body,
    });

    return NextResponse.json({ success: true, lesson: updated });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const lesson = await prisma.lesson.findUnique({ where: { id: params.id } });
    if (!lesson) {
      return NextResponse.json({ success: false, error: "Урок не найден" }, { status: 404 });
    }

    if (lesson.status === "conducted") {
      return NextResponse.json(
        {
          success: false,
          error: "Нельзя удалить проведенный урок! Проведенные уроки защищены от изменений и расчетов зарплат.",
        },
        { status: 400 }
      );
    }

    await prisma.lesson.delete({ where: { id: params.id } });

    return NextResponse.json({ success: true, message: "Урок успешно удален" });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
