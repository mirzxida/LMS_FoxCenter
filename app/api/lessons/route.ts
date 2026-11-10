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

    // 1. Batch creation if array is sent
    if (Array.isArray(body)) {
      const createdLessons = [];
      for (const item of body) {
        const lesson = await prisma.lesson.create({
          data: {
            datetime: item.datetime,
            durationMinutes: item.durationMinutes || 60,
            branchId: item.branchId,
            branchName: item.branchName,
            classroomId: item.classroomId,
            classroomName: item.classroomName,
            teacherId: item.teacherId,
            teacherName: item.teacherName,
            groupId: item.groupId,
            groupName: item.groupName,
            courseId: item.courseId,
            courseTitle: item.courseTitle,
            status: item.status || "planned",
            unlockedByAdmin: false,
            deadlineAt: item.deadlineAt,
            topic: item.topic || "",
            homeworkText: item.homeworkText || "",
            accruedSalary: item.accruedSalary || 1500,
            ratePerLessonSnapshot: item.ratePerLessonSnapshot || 1500,
            ignoreConflict: Boolean(item.ignoreConflict),
          },
        });
        createdLessons.push(lesson);
      }
      return NextResponse.json({ success: true, lessons: createdLessons });
    }

    // 2. Recurring creation: forward-only from specified date until end of the month
    if (body.isRecurring) {
      const start = new Date(body.datetime);
      const startYear = start.getFullYear();
      const startMonth = start.getMonth();
      const startDay = start.getDate();
      const daysInMonth = new Date(startYear, startMonth + 1, 0).getDate();

      const createdLessons = [];
      let currentDay = startDay;

      while (currentDay <= daysInMonth) {
        const dt = new Date(startYear, startMonth, currentDay, start.getHours(), start.getMinutes(), 0, 0);
        const dl = new Date(startYear, startMonth, currentDay, 23, 59, 59, 999);

        const lesson = await prisma.lesson.create({
          data: {
            datetime: dt.toISOString(),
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
            deadlineAt: dl.toISOString(),
            topic: body.topic || "",
            homeworkText: body.homeworkText || "",
            accruedSalary: body.accruedSalary || 1500,
            ratePerLessonSnapshot: body.ratePerLessonSnapshot || 1500,
            ignoreConflict: Boolean(body.ignoreConflict),
          },
        });
        createdLessons.push(lesson);
        currentDay += 7;
      }
      return NextResponse.json({ success: true, lessons: createdLessons, count: createdLessons.length });
    }

    // 3. Single lesson creation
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
