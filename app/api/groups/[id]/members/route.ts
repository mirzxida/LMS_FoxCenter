import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const members = await prisma.groupMember.findMany({ where: { groupId: params.id } });
    const students = await prisma.student.findMany();

    const result = members.map((m) => {
      const student = students.find((s) => s.id === m.studentId);
      return {
        ...m,
        studentName: student?.fullName || "Ученик",
        gradeLevel: student?.gradeLevel || 5,
      };
    });

    return NextResponse.json({ success: true, members: result });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const body = await req.json();
    const { studentId } = body;

    if (!studentId) {
      return NextResponse.json({ success: false, error: "studentId is required" }, { status: 400 });
    }

    const group = await prisma.group.findUnique({ where: { id: params.id } });
    if (!group) {
      return NextResponse.json({ success: false, error: "Группа не найдена" }, { status: 404 });
    }

    // Add student to group
    const member = await prisma.groupMember.create({
      data: {
        groupId: params.id,
        studentId,
        courseId: group.courseId || "default-course",
      },
    });

    return NextResponse.json({ success: true, member });
  } catch (error: any) {
    console.error("Error adding student to group:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const { searchParams } = new URL(req.url);
    const studentId = searchParams.get("studentId");

    if (!studentId) {
      return NextResponse.json({ success: false, error: "studentId is required" }, { status: 400 });
    }

    const deleted = await prisma.groupMember.delete({
      where: {
        groupId: params.id,
        studentId,
      },
    });

    return NextResponse.json({ success: true, deleted });
  } catch (error: any) {
    console.error("Error removing student from group:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
