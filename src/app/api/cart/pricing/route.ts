import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { attachPromotionPricing } from "@/lib/promotions";
import { getPromotionVariantPrice } from "@/lib/promotionPricing";
import {
  findInventorySelection,
  isProductAvailable,
} from "@/lib/inventory";

const schema = z.object({
  items: z.array(z.object({
    productId: z.uuid(),
    color: z.string().min(1).max(100),
    size: z.string().min(1).max(40),
  })).max(100),
});

export async function POST(request: Request) {
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "سبد خرید معتبر نیست." }, { status: 400 });
  const products = await prisma.product.findMany({
    where: { id: { in: [...new Set(parsed.data.items.map((item) => item.productId))] }, published: true },
    include: { category: true },
  });
  const promoted = await attachPromotionPricing(products);
  const map = new Map(promoted.map((product) => [product.id, product]));
  const prices = parsed.data.items.map((item) => {
    const product = map.get(item.productId);
    const selection = product
      ? findInventorySelection(product.variants, item.color, item.size)
      : null;
    const productAvailable = Boolean(product && isProductAvailable(product));
    const availableStock = productAvailable ? selection?.size.stock ?? 0 : 0;

    if (!product || !selection) {
      return {
        productId: item.productId,
        color: item.color,
        size: item.size,
        price: null,
        availableStock,
        isAvailable: false,
      };
    }

    const originalPrice = selection.size.priceOverride ?? product.basePrice;
    const promotion = getPromotionVariantPrice(
      product.promotionPricing,
      selection.variant.color,
      selection.size.size,
    );
    return {
      productId: item.productId,
      color: item.color,
      size: item.size,
      price: promotion?.finalPrice ?? originalPrice,
      availableStock,
      isAvailable: availableStock > 0,
    };
  });
  return NextResponse.json({ prices }, { headers: { "Cache-Control": "no-store" } });
}
