import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const branches = await prisma.branch.findMany();
    return NextResponse.json({ success: true, branches });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    if (!body.name || !body.name.trim()) {
      return NextResponse.json(
        { success: false, error: "Название филиала обязательно" },
        { status: 400 }
      );
    }

    const branch = await prisma.branch.create({
      data: {
        id: body.id,
        name: body.name.trim(),
        shortName: body.shortName ? body.shortName.trim() : body.name.trim(),
        address: body.address ? body.address.trim() : "",
        phone: body.phone ? body.phone.trim() : "",
        colorBadge: body.colorBadge || "bg-purple-100 text-purple-800 border-purple-200",
        isActive: body.isActive !== undefined ? body.isActive : true,
      },
    });

    return NextResponse.json({ success: true, branch }, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
