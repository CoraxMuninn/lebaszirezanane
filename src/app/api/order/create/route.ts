import { Prisma } from "@/generated/prisma/client";
import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { validateDiscountForUser, computeOrderTotals, getDuplicateUsageMessage } from "@/lib/discount";
import {
  InventoryValidationError,
  getInventoryReservationExpiry,
  validateAndReserveOrderInventory,
} from "@/lib/orderInventory";
import { orderCreateSchema } from "@/lib/orderValidation";
import { recordServerEvent } from "@/lib/observability";
import { applyPromotionsToOrderLines } from "@/lib/promotions";
import { calculateShippingQuote } from "@/lib/shipping";

export async function POST(request: Request) {
  // Auth + input parsing happen before the transaction so their values
  // (userId, discountCodeId) remain in scope for the error handler below.
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const parsedBody = orderCreateSchema.safeParse(await request.json().catch(() => null));
  if (!parsedBody.success) {
    return NextResponse.json(
      { error: parsedBody.error.issues[0]?.message ?? "اطلاعات سفارش معتبر نیست." },
      { status: 400 },
    );
  }
  const { checkoutToken, items, address, discreetShipping, discountCodeId } = parsedBody.data;
  const existingOrder = await prisma.order.findUnique({ where: { checkoutToken } });
  if (existingOrder) {
    if (existingOrder.userId !== userId) {
      return NextResponse.json({ error: "شناسه پرداخت قبلاً استفاده شده است." }, { status: 409 });
    }
    if (existingOrder.status === "Cancelled") {
      return NextResponse.json({ error: "این تلاش پرداخت بسته شده است؛ دوباره اقدام کنید." }, { status: 409 });
    }
    return NextResponse.json({
      success: true,
      orderId: existingOrder.id,
      authority: existingOrder.paymentAuthority,
      reused: true,
    });
  }

  try {
    // Validate stock and reserve availability, then create the pending order in
    // one transaction. Physical stock is intentionally NOT decremented here;
    // payment verification performs the only deduction after gateway success.
    const createdOrder = await prisma.$transaction(async (tx: Prisma.TransactionClient) => {
      await validateAndReserveOrderInventory(tx, items);
      await applyPromotionsToOrderLines(tx, items);

      // 1. Validate + compute the discount server-side (never trust the client).
      //    Returns the authoritative discount amount, or throws a Persian error.
      let finalDiscountCodeId: string | null = null;
      let finalDiscountAmount = 0;
      if (discountCodeId) {
        const result = await validateDiscountForUser(tx, { userId, discountCodeId, items });
        finalDiscountCodeId = result.discountCodeId;
        finalDiscountAmount = result.discountAmount;
      }

      // Authoritative promotion, coupon, shipping and total calculation.
      const promotedSubtotal = items.reduce(
        (total, item) => total + item.price * item.quantity,
        0,
      );
      const shippingQuote = await calculateShippingQuote(
        address.province,
        promotedSubtotal,
        tx,
      );
      const { totalAmount } = computeOrderTotals(
        items,
        finalDiscountAmount,
        shippingQuote.shippingPrice,
      );

      // 2. Create the pending order and its expiring inventory reservation
      const order = await tx.order.create({
        data: {
          checkoutToken,
          userId,
          status: "Pending",
          shippingAddress: JSON.stringify(address),
          discreetShipping: !!discreetShipping,
          shippingMethod: shippingQuote.methodCode,
          shippingStatus: "Pending",
          shippingCost: shippingQuote.shippingPrice,
          shippingZoneName: shippingQuote.zoneName,
          estimatedDelivery: shippingQuote.estimatedDeliveryText,
          paymentGateway: "ZarinPal",
          discountCodeId: finalDiscountCodeId,
          discountAmount: finalDiscountAmount,
          totalAmount: totalAmount,
          paymentAuthority: `ZARIN_${Date.now()}`,
          paymentStatus: "Pending",
          inventoryStatus: "Pending",
          inventoryExpiresAt: getInventoryReservationExpiry(),
        },
      });

      // 3. Reserve one-time coupon usage. It becomes Redeemed and increments
      // timesUsed only after verified payment; failed payment deletes it.
      if (finalDiscountCodeId) {
        await tx.discountCodeUsage.create({
          data: {
            userId,
            discountCodeId: finalDiscountCodeId,
            orderId: order.id,
            discountAmount: finalDiscountAmount,
            status: "Reserved",
          },
        });
      }

      // 4. Persist all reserved SKU lines in one batched write.
      await tx.orderItem.createMany({
        data: items.map((item) => ({
          orderId: order.id,
          productId: item.productId,
          productTitleSnapshot: item.title,
          productImageSnapshot: item.image || null,
          variantSnapshot: item.variantLabel || `${item.color} / ${item.size}`,
          color: item.color,
          size: item.size,
          originalUnitPrice: item.originalPrice ?? item.price,
          unitPrice: item.price,
          promotionIdSnapshot: item.promotionId ?? null,
          promotionNameSnapshot: item.promotionName ?? null,
          promotionDiscountAmount: item.promotionDiscountAmount ?? 0,
          quantity: item.quantity,
        })),
      });

      return order;
    });

    recordServerEvent("info", "order.created", {
      orderId: createdOrder.id,
      userId,
      totalAmount: createdOrder.totalAmount,
      hasDiscount: Boolean(createdOrder.discountCodeId),
    });
    return NextResponse.json({
      success: true,
      orderId: createdOrder.id,
      authority: createdOrder.paymentAuthority,
    });
  } catch (error) {
    const racedOrder = await prisma.order.findUnique({ where: { checkoutToken } }).catch(() => null);
    if (racedOrder?.userId === userId && racedOrder.status !== "Cancelled") {
      return NextResponse.json({
        success: true,
        orderId: racedOrder.id,
        authority: racedOrder.paymentAuthority,
        reused: true,
      });
    }
    // Race-condition safety net: translate a duplicate-usage failure into the
    // clear Persian message. Handles P2002 (unique-constraint violation) and
    // SQLite concurrency errors by consulting the authoritative on-disk state.
    const dupMessage = await getDuplicateUsageMessage(error, { userId, discountCodeId, prisma });
    if (dupMessage) {
      return NextResponse.json({ error: dupMessage }, { status: 409 });
    }
    if (error instanceof InventoryValidationError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    recordServerEvent("error", "order.create_failed", { userId }, error);
    const message = error instanceof Error ? error.message : "ثبت سفارش به دلیل بروز خطای همزمانی انبار ناموفق بود";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
