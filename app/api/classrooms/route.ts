import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const branchId = searchParams.get("branchId");
    const includeInactive = searchParams.get("includeInactive") === "true";

    let classrooms = await prisma.classroom.findMany();

    if (branchId && branchId !== "all") {
      classrooms = classrooms.filter((c) => c.branchId === branchId);
    }

    if (!includeInactive) {
      classrooms = classrooms.filter((c) => c.isActive !== false);
    }

    return NextResponse.json({ success: true, classrooms });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();

    if (!body.name || !body.branchId || !body.capacity) {
      return NextResponse.json(
        { success: false, error: "Название, филиал и вместимость обязательны" },
        { status: 400 }
      );
    }

    const classroom = await prisma.classroom.create({
      data: {
        name: body.name.trim(),
        capacity: Number(body.capacity) || 15,
        branchId: body.branchId,
        branchName: body.branchName || "",
        equipment: body.equipment ? body.equipment.trim() : "Маркерная доска",
        isActive: true,
      },
    });

    return NextResponse.json({ success: true, classroom });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
