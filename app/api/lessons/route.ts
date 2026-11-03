import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const branchId = searchParams.get("branchId");
    const teacherId = searchParams.get("teacherId");
    const status = searchParams.get("status");

    let lessons = await prisma.lesson.findMany();

    if (branchId && branchId !== "all") {
      lessons = lessons.filter((l) => l.branchId === branchId);
    }
    if (teacherId && teacherId !== "all") {
      lessons = lessons.filter((l) => l.teacherId === teacherId);
    }
    if (status && status !== "all") {
      lessons = lessons.filter((l) => l.status === status);
    }

    return NextResponse.json({ success: true, lessons });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();

    const lesson = await prisma.lesson.create({
      data: {
        datetime: body.datetime,
        durationMinutes: body.durationMinutes || 60,
        branchId: body.branchId,
        branchName: body.branchName,
        classroomId: body.classroomId,
        classroomName: body.classroomName,
        teacherId: body.teacherId,
        teacherName: body.teacherName,
        groupId: body.groupId,
        groupName: body.groupName,
        courseId: body.courseId,
        courseTitle: body.courseTitle,
        status: body.status || "planned",
        unlockedByAdmin: false,
        deadlineAt: body.deadlineAt,
        topic: body.topic || "",
        homeworkText: body.homeworkText || "",
        accruedSalary: body.accruedSalary || 1500,
        ratePerLessonSnapshot: body.ratePerLessonSnapshot || 1500,
        ignoreConflict: Boolean(body.ignoreConflict),
      },
    });

    return NextResponse.json({ success: true, lesson });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
