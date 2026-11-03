import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function PATCH(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const body = await req.json();
    const { action } = body; // "fulfill" | "cancel"

    const order = await prisma.storeOrder.findUnique({ where: { id: params.id } });
    if (!order) {
      return NextResponse.json({ success: false, error: "Order not found" }, { status: 404 });
    }

    if (order.status !== "pending") {
      return NextResponse.json({ success: false, error: "Order is already finalized" }, { status: 400 });
    }

    const student = await prisma.student.findUnique({ where: { id: order.studentId } });
    if (!student) {
      return NextResponse.json({ success: false, error: "Student not found" }, { status: 404 });
    }

    if (action === "fulfill") {
      // 1. Decrement store stock
      const item = await prisma.storeItem.findUnique({ where: { id: order.itemId } });
      if (item && item.stockQuantity > 0) {
        await prisma.storeItem.update({
          where: { id: item.id },
          data: { stockQuantity: item.stockQuantity - 1 },
        });
      }

      // 2. Permanent deduction from balance and release hold
      const newBalance = Math.max(0, student.foxesBalance - order.priceFoxesSnapshot);
      const newHeld = Math.max(0, student.foxesHeld - order.priceFoxesSnapshot);
      await prisma.student.update({
        where: { id: student.id },
        data: {
          foxesBalance: newBalance,
          foxesHeld: newHeld,
        },
      });

      // 3. Mark completed
      const updatedOrder = await prisma.storeOrder.update({
        where: { id: order.id },
        data: { status: "completed" },
      });

      // 4. Ledger
      await prisma.foxesLedger.create({
        data: {
          studentId: student.id,
          amount: -order.priceFoxesSnapshot,
          type: "store_charge",
          description: `Окончательное списание за выданный товар: ${order.itemTitle}`,
          balanceAfter: newBalance,
        },
      });

      return NextResponse.json({ success: true, order: updatedOrder });
    } else if (action === "cancel") {
      // Unfreeze hold
      const newHeld = Math.max(0, student.foxesHeld - order.priceFoxesSnapshot);
      await prisma.student.update({
        where: { id: student.id },
        data: { foxesHeld: newHeld },
      });

      const updatedOrder = await prisma.storeOrder.update({
        where: { id: order.id },
        data: { status: "canceled" },
      });

      await prisma.foxesLedger.create({
        data: {
          studentId: student.id,
          amount: order.priceFoxesSnapshot,
          type: "store_refund",
          description: `Возврат монет по отмененному заказу: ${order.itemTitle}`,
          balanceAfter: student.foxesBalance,
        },
      });

      return NextResponse.json({ success: true, order: updatedOrder });
    }

    return NextResponse.json({ success: false, error: "Invalid action" }, { status: 400 });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
