import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const orders = await prisma.storeOrder.findMany();
    return NextResponse.json({ success: true, orders });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { studentId, itemId } = body;

    let student = await prisma.student.findUnique({ where: { id: studentId } });
    if (!student) {
      const users = await prisma.user.findMany();
      const user = users.find((u) => u.role === "student");
      if (user) {
        student = await prisma.student.create({
          data: {
            id: studentId || "s-1",
            userId: user.id,
            fullName: user.name,
            gradeLevel: 5,
            status: "active",
            paymentStatus: "paid",
            foxesBalance: 100,
            foxesHeld: 0,
          },
        });
      } else {
        return NextResponse.json({ success: false, error: "Student not found" }, { status: 404 });
      }
    }

    const item = await prisma.storeItem.findUnique({ where: { id: itemId } });
    if (!item || item.stockQuantity <= 0) {
      return NextResponse.json({ success: false, error: "Item out of stock" }, { status: 400 });
    }

    const available = student.foxesBalance - student.foxesHeld;
    if (available < item.priceFoxes) {
      return NextResponse.json({ success: false, error: "Insufficient available Foxes" }, { status: 400 });
    }

    // 1. Create order with status 'pending'
    const order = await prisma.storeOrder.create({
      data: {
        studentId: student.id,
        studentName: student.fullName,
        itemId: item.id,
        itemTitle: item.title,
        priceFoxesSnapshot: item.priceFoxes,
        status: "pending",
      },
    });

    // 2. Hold coins
    const newHeld = student.foxesHeld + item.priceFoxes;
    await prisma.student.update({
      where: { id: student.id },
      data: { foxesHeld: newHeld },
    });

    // 3. Ledger entry
    await prisma.foxesLedger.create({
      data: {
        studentId: student.id,
        amount: -item.priceFoxes,
        type: "store_hold",
        description: `Заморозка монет под заказ #${order.id.slice(-4)}: ${item.title}`,
        balanceAfter: student.foxesBalance,
      },
    });

    return NextResponse.json({ success: true, order });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
