import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const branch = await prisma.branch.findUnique({
      where: { id: params.id },
    });
    if (!branch) {
      return NextResponse.json({ success: false, error: "Branch not found" }, { status: 404 });
    }
    return NextResponse.json({ success: true, branch });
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

    const updateData: any = {};
    if (body.name !== undefined) updateData.name = body.name.trim();
    if (body.shortName !== undefined) updateData.shortName = body.shortName.trim();
    if (body.address !== undefined) updateData.address = body.address.trim();
    if (body.phone !== undefined) updateData.phone = body.phone.trim();
    if (body.colorBadge !== undefined) updateData.colorBadge = body.colorBadge;
    if (body.isActive !== undefined) updateData.isActive = Boolean(body.isActive);

    const updated = await prisma.branch.update({
      where: { id: params.id },
      data: updateData,
    });

    return NextResponse.json({ success: true, branch: updated });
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
    const softDeleted = await prisma.branch.delete({
      where: { id: params.id },
    });

    return NextResponse.json({ success: true, branch: softDeleted });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
