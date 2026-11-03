import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const includeInactive = searchParams.get("includeInactive") === "true";

    const courses = await prisma.course.findMany({
      where: includeInactive ? undefined : { isActive: true },
    });

    return NextResponse.json({ success: true, courses });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();

    if (!body.title || !body.title.trim()) {
      return NextResponse.json(
        { success: false, error: "Название предмета обязательно" },
        { status: 400 }
      );
    }

    const type = body.type === "ENT" ? "ENT" : "SS";
    const durationMinutes = Number(body.durationMinutes) || (type === "ENT" ? 45 : 60);

    const course = await prisma.course.create({
      data: {
        id: body.id,
        title: body.title.trim(),
        type,
        durationMinutes,
        category: body.category ? body.category.trim() : (type === "ENT" ? "ЕНТ подготовка" : "Школьная программа"),
        colorCode: body.colorCode || (type === "ENT" ? "#2563EB" : "#7C3AED"),
        isActive: body.isActive !== undefined ? Boolean(body.isActive) : true,
      },
    });

    return NextResponse.json({ success: true, course }, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
