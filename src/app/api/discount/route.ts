import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { getDiscountRuleError } from "@/lib/discount";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const codeInput = (searchParams.get("code") ?? "").trim().toUpperCase();
    const subtotal = Number(searchParams.get("subtotal") ?? 0);
    if (!codeInput || !Number.isFinite(subtotal) || subtotal < 0) {
      return NextResponse.json({ valid: false, error: "کد یا مبلغ سبد خرید معتبر نیست" }, { status: 400 });
    }

    const session = await auth();
    const discount = await prisma.discountCode.findUnique({ where: { code: codeInput } });
    if (!discount) return NextResponse.json({ valid: false, error: "کد تخفیف وارد شده وجود ندارد" });

    const [activeUsageCount, existing] = await Promise.all([
      prisma.discountCodeUsage.count({
        where: { discountCodeId: discount.id, status: { in: ["Reserved", "Redeemed"] } },
      }),
      session?.user?.id
        ? prisma.discountCodeUsage.findUnique({
            where: { userId_discountCodeId: { userId: session.user.id, discountCodeId: discount.id } },
          })
        : Promise.resolve(null),
    ]);
    const error = getDiscountRuleError(discount, {
      subtotal: Math.round(subtotal),
      activeUsageCount,
      alreadyUsed: Boolean(existing),
    });
    if (error) return NextResponse.json({ valid: false, error });

    return NextResponse.json({
      valid: true,
      id: discount.id,
      code: discount.code,
      type: discount.type,
      value: discount.value,
      minimumPurchaseAmount: discount.minimumPurchaseAmount,
    });
  } catch (error) {
    console.error("Discount check API Error:", error);
    return NextResponse.json({ valid: false, error: "خطا در بررسی کد تخفیف" }, { status: 500 });
  }
}
