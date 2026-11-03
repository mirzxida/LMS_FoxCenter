import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const classroom = await prisma.classroom.findUnique({
      where: { id: params.id },
    });
    if (!classroom) {
      return NextResponse.json({ success: false, error: "Classroom not found" }, { status: 404 });
    }
    return NextResponse.json({ success: true, classroom });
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

    const updated = await prisma.classroom.update({
      where: { id: params.id },
      data: {
        ...(body.name !== undefined && { name: body.name.trim() }),
        ...(body.capacity !== undefined && { capacity: Number(body.capacity) }),
        ...(body.branchId !== undefined && { branchId: body.branchId }),
        ...(body.equipment !== undefined && { equipment: body.equipment.trim() }),
        ...(body.isActive !== undefined && { isActive: Boolean(body.isActive) }),
      },
    });

    return NextResponse.json({ success: true, classroom: updated });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    // Soft delete: sets isActive = false
    const softDeleted = await prisma.classroom.delete({
      where: { id: params.id },
    });

    return NextResponse.json({ success: true, classroom: softDeleted });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
