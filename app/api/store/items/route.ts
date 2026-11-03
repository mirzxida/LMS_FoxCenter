import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const items = await prisma.storeItem.findMany();
    return NextResponse.json({ success: true, items });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();

    const item = await prisma.storeItem.create({
      data: {
        title: body.title,
        priceFoxes: Number(body.priceFoxes) || 10,
        stockQuantity: Number(body.stockQuantity) || 1,
        category: body.category || "Мерч",
        isActive: true,
      },
    });

    return NextResponse.json({ success: true, item });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
