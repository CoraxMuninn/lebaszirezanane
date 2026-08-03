import { Prisma } from "@/generated/prisma/client";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { verifyWithGateway } from "@/lib/payment/zarinpal";
import {
  InventoryValidationError,
  finalizeFailedOrderInventory,
  finalizePaidOrderInventory,
} from "@/lib/orderInventory";
import { finalizeOrderDiscount, releaseOrderDiscount } from "@/lib/discount";
import { paymentVerifySchema } from "@/lib/orderValidation";
import { recordServerEvent } from "@/lib/observability";

/**
 * PAYMENT VERIFICATION — database-first, idempotent, server-trusted.
 *
 * Inputs: `orderId` + `authority` only. The client's `status` flag, URL
 * amounts, localStorage totals and React state are all ignored. The flow:
 *
 *   1. Authenticate; load the order from the DATABASE (single source of truth).
 *   2. Validate ownership (IDOR) and authority binding.
 *   3. Idempotency: already-Paid → success replay; already-Cancelled →
 *      failure replay. No double side effects on refresh / duplicate calls.
 *   4. Verify with the gateway server-side using the DB amount
 *      (real ZarinPal verify.json in production; the server-recorded mock
 *      outcome in dev — never a client-supplied flag).
 *   5. Success → atomically validate/decrement SKU stock and mark Paid.
 *      Failure → cancel and release the reservation without reducing stock.
 *      InventoryLock + inventoryStatus make both branches concurrency-safe.
 */
export async function POST(request: Request) {
  try {
    // 1. Authenticate the session
    const session = await auth();
    const userId = session?.user?.id;
    if (!userId) {
      return NextResponse.json({ success: false, error: "کاربر احراز هویت نشده است" }, { status: 401 });
    }

    const parsedBody = paymentVerifySchema.safeParse(await request.json().catch(() => null));
    if (!parsedBody.success) {
      return NextResponse.json(
        { success: false, error: parsedBody.error.issues[0]?.message ?? "اطلاعات پرداخت معتبر نیست." },
        { status: 400 },
      );
    }
    const { orderId, authority } = parsedBody.data;

    // 2. Load the order — the database is the single source of truth.
    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: { items: true },
    });

    if (!order) {
      return NextResponse.json({ success: false, error: "سفارش یافت نشد" }, { status: 404 });
    }

    // IDOR protection: the order must belong to the logged-in user.
    if (order.userId !== userId) {
      return NextResponse.json({ success: false, error: "شما مجاز به تایید این سفارش نیستید" }, { status: 403 });
    }

    // Authority binding: the callback authority must match the one generated
    // at order creation. Rejects forged / replayed / cross-order callbacks.
    if (!order.paymentAuthority || order.paymentAuthority !== authority) {
      return NextResponse.json({ success: false, error: "شناسه پرداخت نامعتبر است" }, { status: 400 });
    }

    // 3. Idempotent replays (refresh, duplicate callback, returning later).
    if (order.paymentStatus === "Paid") {
      return NextResponse.json({
        success: true,
        message: "این سفارش از قبل پرداخت شده است",
        order: publicOrder(order),
      });
    }
    if (order.status === "Cancelled") {
      return NextResponse.json({
        success: false,
        error: "این تراکنش قبلاً لغو شده و هیچ کسر جدیدی از انبار انجام نمی‌شود.",
      });
    }
    if (order.status !== "Pending") {
      // Shipped / Delivered / … — nothing for the payment flow to do.
      return NextResponse.json({
        success: true,
        message: "وضعیت سفارش قبلاً نهایی شده است",
        order: publicOrder(order),
      });
    }

    // 4. Server-side gateway verification with the DATABASE amount.
    const gateway = await verifyWithGateway({
      authority,
      amountToman: order.totalAmount,
      gatewayApproved: order.paymentStatus === "GatewayApproved",
      storedRefId: order.paymentRefId,
    });

    if (gateway.ok) {
      // Physical inventory changes and Pending→Paid happen in one transaction.
      // InventoryLock serializes concurrent callbacks and inventoryStatus makes
      // refreshes/replays idempotent.
      const refId = order.paymentRefId ?? gateway.refId ?? null;
      const paidOrder = await prisma.$transaction(async (tx: Prisma.TransactionClient) => {
        const finalized = await finalizePaidOrderInventory(tx, orderId, refId);
        await finalizeOrderDiscount(tx, orderId);
        return finalized;
      });

      recordServerEvent("info", "payment.succeeded", {
        orderId,
        userId,
        totalAmount: paidOrder.totalAmount,
      });
      return NextResponse.json({
        success: true,
        message: "پرداخت با موفقیت تایید شد و موجودی انبار به‌روزرسانی گردید.",
        order: publicOrder(paidOrder),
      });
    }

    // A failed/cancelled payment releases a pending reservation. New orders
    // have not changed physical stock, while legacy pre-deducted orders are
    // restored exactly once by the inventory lifecycle helper.
    const failedOrder = await prisma.$transaction(async (tx: Prisma.TransactionClient) => {
      const finalized = await finalizeFailedOrderInventory(tx, orderId);
      await releaseOrderDiscount(tx, orderId);
      return finalized;
    });

    recordServerEvent("warn", "payment.failed", {
      orderId,
      userId,
      paymentStatus: failedOrder.paymentStatus,
    });
    return NextResponse.json({
      success: false,
      error:
        failedOrder.inventoryStatus === "Restored"
          ? "پرداخت ناموفق بود و موجودی رزروشده به انبار بازگشت."
          : gateway.error || "تراکنش بانکی ناموفق بود یا توسط کاربر لغو گردید.",
    });
  } catch (error) {
    if (error instanceof InventoryValidationError) {
      return NextResponse.json(
        { success: false, error: error.message },
        { status: error.status },
      );
    }
    recordServerEvent("error", "payment.verification_error", {}, error);
    return NextResponse.json({ success: false, error: "بروز خطا در تایید تراکنش" }, { status: 500 });
  }
}

/** Strips internal fields before returning an order to the client. */
function publicOrder(order: {
  id: string;
  paymentRefId: string | null;
  totalAmount: number;
  shippingAddress: string;
  discreetShipping: boolean;
  status: string;
  paymentStatus: string;
}) {
  return {
    id: order.id,
    paymentRefId: order.paymentRefId,
    totalAmount: order.totalAmount,
    shippingAddress: order.shippingAddress,
    discreetShipping: order.discreetShipping,
    status: order.status,
    paymentStatus: order.paymentStatus,
  };
}
