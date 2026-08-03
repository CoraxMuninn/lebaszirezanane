import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { generateMockRefId, isMockGateway } from "@/lib/payment/zarinpal";
import { mockGatewaySchema } from "@/lib/orderValidation";

/**
 * MOCK GATEWAY RESULT RECORDER (dev/simulator only).
 *
 * The in-app ZarinPal simulator posts the payment outcome here BEFORE
 * redirecting to the callback page. The outcome is stored server-side on the
 * order row, so the later verification step never has to trust a client
 * `status` query param. In production (real merchant id) this endpoint is
 * disabled — verification talks to ZarinPal directly.
 *
 * Idempotent: repeated calls (double-click, refresh, back button) cannot
 * change an outcome that was already recorded, and can never touch an order
 * that already left the Pending state.
 */
export async function POST(request: Request) {
  if (!isMockGateway) {
    return NextResponse.json(
      { success: false, error: "درگاه شبیه‌سازی در حالت production غیرفعال است" },
      { status: 404 },
    );
  }

  try {
    const session = await auth();
    const userId = session?.user?.id;
    if (!userId) {
      return NextResponse.json({ success: false, error: "کاربر احراز هویت نشده است" }, { status: 401 });
    }

    const parsedBody = mockGatewaySchema.safeParse(await request.json().catch(() => null));
    if (!parsedBody.success) {
      return NextResponse.json({ success: false, error: "پارامترهای درخواست نامعتبر است" }, { status: 400 });
    }
    const { orderId, authority, result } = parsedBody.data;

    const order = await prisma.order.findUnique({ where: { id: orderId } });
    if (!order) {
      return NextResponse.json({ success: false, error: "سفارش یافت نشد" }, { status: 404 });
    }
    if (order.userId !== userId) {
      return NextResponse.json({ success: false, error: "دسترسی غیرمجاز" }, { status: 403 });
    }
    if (order.paymentAuthority !== authority) {
      return NextResponse.json({ success: false, error: "شناسه پرداخت نامعتبر است" }, { status: 400 });
    }

    // Idempotency: only a Pending order with a Pending payment can receive a
    // gateway outcome; replays return the existing state without mutation.
    if (order.status !== "Pending" || order.paymentStatus !== "Pending") {
      return NextResponse.json({ success: true, recorded: order.paymentStatus });
    }

    const approved = result === "OK";
    const updated = await prisma.order.updateMany({
      // Atomic guard: the WHERE re-checks Pending so two concurrent calls
      // can never both record an outcome.
      where: { id: orderId, status: "Pending", paymentStatus: "Pending" },
      data: {
        paymentStatus: approved ? "GatewayApproved" : "GatewayRejected",
        ...(approved ? { paymentRefId: generateMockRefId() } : {}),
      },
    });

    if (updated.count === 0) {
      const current = await prisma.order.findUnique({ where: { id: orderId } });
      return NextResponse.json({ success: true, recorded: current?.paymentStatus ?? "unknown" });
    }

    return NextResponse.json({ success: true, recorded: approved ? "GatewayApproved" : "GatewayRejected" });
  } catch (error) {
    console.error("Mock gateway record error:", error);
    return NextResponse.json({ success: false, error: "خطای داخلی درگاه" }, { status: 500 });
  }
}
