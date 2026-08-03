import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";

/**
 * Order status lookup — the payment pages' single source of truth.
 * Returns the authoritative amount + payment state for an order owned by the
 * current user. The gateway/pay UI reads the amount from HERE, never from a
 * URL parameter, localStorage or React state.
 */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const session = await auth();
    const userId = session?.user?.id;
    if (!userId) {
      return NextResponse.json({ success: false, error: "کاربر احراز هویت نشده است" }, { status: 401 });
    }

    const { id } = await params;
    const order = await prisma.order.findUnique({
      where: { id },
      select: {
        id: true,
        userId: true,
        status: true,
        paymentStatus: true,
        paymentAuthority: true,
        paymentRefId: true,
        totalAmount: true,
        discountAmount: true,
        shippingAddress: true,
        discreetShipping: true,
        createdAt: true,
      },
    });

    if (!order) {
      return NextResponse.json({ success: false, error: "سفارش یافت نشد" }, { status: 404 });
    }
    // IDOR protection
    if (order.userId !== userId) {
      return NextResponse.json({ success: false, error: "دسترسی غیرمجاز" }, { status: 403 });
    }

    const { userId: _omit, ...safe } = order;
    void _omit;
    return NextResponse.json(
      { success: true, order: safe },
      { headers: { "Cache-Control": "private, no-store" } },
    );
  } catch (error) {
    console.error("Order status GET error:", error);
    return NextResponse.json({ success: false, error: "خطای داخلی سرور" }, { status: 500 });
  }
}
