import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const group = await prisma.group.findUnique({ where: { id: params.id } });
    if (!group) {
      return NextResponse.json({ success: false, error: "Группа не найдена" }, { status: 404 });
    }
    const members = await prisma.groupMember.findMany({ where: { groupId: group.id } });
    return NextResponse.json({
      success: true,
      group: {
        ...group,
        studentCount: members.length,
      },
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PATCH(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const body = await req.json();
    const { name, gradeLevel, isActive, maxCapacity } = body;

    const updateData: any = {};
    if (name !== undefined) updateData.name = name.trim();
    if (gradeLevel !== undefined) updateData.gradeLevel = Number(gradeLevel);
    if (isActive !== undefined) updateData.isActive = Boolean(isActive);
    if (maxCapacity !== undefined) updateData.maxCapacity = Number(maxCapacity);

    const updated = await prisma.group.update({
      where: { id: params.id },
      data: updateData,
    });

    return NextResponse.json({ success: true, group: updated });
  } catch (error: any) {
    console.error("Error updating group:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    // Soft delete
    const updated = await prisma.group.update({
      where: { id: params.id },
      data: { isActive: false },
    });
    return NextResponse.json({ success: true, group: updated });
  } catch (error: any) {
    console.error("Error deleting group:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
