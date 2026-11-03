import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const members = await prisma.groupMember.findMany();
    return NextResponse.json({ success: true, members });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { groupId, studentId, courseId } = body;

    if (!groupId || !studentId) {
      return NextResponse.json(
        { success: false, error: "groupId and studentId are required" },
        { status: 400 }
      );
    }

    const group = await prisma.group.findUnique({ where: { id: groupId } });
    if (!group) {
      return NextResponse.json({ success: false, error: "Группа не найдена" }, { status: 404 });
    }

    const member = await prisma.groupMember.create({
      data: {
        groupId,
        studentId,
        courseId: courseId || group.courseId || "default-course",
      },
    });

    return NextResponse.json({ success: true, member });
  } catch (error: any) {
    console.error("Error creating group member:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const groupId = searchParams.get("groupId");
    const studentId = searchParams.get("studentId");

    if (!groupId || !studentId) {
      return NextResponse.json(
        { success: false, error: "groupId and studentId are required" },
        { status: 400 }
      );
    }

    const deleted = await prisma.groupMember.delete({
      where: {
        groupId,
        studentId,
      },
    });

    return NextResponse.json({ success: true, deleted });
  } catch (error: any) {
    console.error("Error deleting group member:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
