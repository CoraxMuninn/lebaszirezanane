import type { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { getVariantPriceKey, parseProductVariants } from "@/lib/inventory";
import type { PriceBreakdown, ProductPromotionPricing } from "@/lib/types";
import { calculatePromotionPrice } from "@/lib/promotionPricing";

interface PromotionProductSource {
  id: string;
  categoryId: string;
  basePrice: number;
  variants: string;
}

type PromotionWithTargets = Prisma.PromotionGetPayload<{
  include: { categories: { select: { categoryId: true } }; products: { select: { productId: true } } };
}>;

type PromotionDb = Pick<Prisma.TransactionClient, "promotion" | "product">;

const SCOPE_WEIGHT: Record<string, number> = { Product: 3, Category: 2, Global: 1 };

function calculatePrice(originalPrice: number, promotions: readonly PromotionWithTargets[]): PriceBreakdown {
  let finalPrice = originalPrice;
  for (const promotion of promotions) {
    finalPrice = calculatePromotionPrice(finalPrice, promotion).finalPrice;
  }
  const discountAmount = originalPrice - finalPrice;
  return {
    originalPrice,
    discountAmount,
    finalPrice,
    percentageSaved: originalPrice > 0 ? Math.round((discountAmount / originalPrice) * 100) : 0,
  };
}

function applicablePromotions(
  product: PromotionProductSource,
  promotions: readonly PromotionWithTargets[],
): PromotionWithTargets[] {
  const matches = promotions.filter((promotion) => {
    if (promotion.scope === "Global") return true;
    if (promotion.scope === "Product") return promotion.products.some((target) => target.productId === product.id);
    if (promotion.scope === "Category") return promotion.categories.some((target) => target.categoryId === product.categoryId);
    return false;
  }).sort((left, right) =>
    (SCOPE_WEIGHT[right.scope] ?? 0) - (SCOPE_WEIGHT[left.scope] ?? 0)
      || right.priority - left.priority
      || right.startsAt.getTime() - left.startsAt.getTime(),
  );
  if (matches.length === 0) return [];
  const primary = matches[0];
  return primary.stackingEnabled
    ? [primary, ...matches.slice(1).filter((promotion) => promotion.stackingEnabled)]
    : [primary];
}

async function loadActivePromotions(
  db: PromotionDb,
  products: readonly PromotionProductSource[],
  now = new Date(),
): Promise<PromotionWithTargets[]> {
  if (products.length === 0) return [];
  const productIds = products.map((product) => product.id);
  const categoryIds = [...new Set(products.map((product) => product.categoryId))];
  return db.promotion.findMany({
    where: {
      isActive: true,
      startsAt: { lte: now },
      endsAt: { gte: now },
      OR: [
        { scope: "Global" },
        { scope: "Product", products: { some: { productId: { in: productIds } } } },
        { scope: "Category", categories: { some: { categoryId: { in: categoryIds } } } },
      ],
    },
    include: {
      categories: { select: { categoryId: true } },
      products: { select: { productId: true } },
    },
  });
}

function pricingForProduct(
  product: PromotionProductSource,
  promotions: readonly PromotionWithTargets[],
): ProductPromotionPricing | null {
  const applied = applicablePromotions(product, promotions);
  if (applied.length === 0) return null;
  const primary = applied[0];
  const base = calculatePrice(product.basePrice, applied);
  const variantPrices: Record<string, PriceBreakdown> = {};
  const memo = new Map<number, PriceBreakdown>([[product.basePrice, base]]);
  for (const variant of parseProductVariants(product.variants)) {
    for (const size of variant.sizes) {
      const original = size.priceOverride ?? product.basePrice;
      const breakdown = memo.get(original) ?? calculatePrice(original, applied);
      memo.set(original, breakdown);
      variantPrices[getVariantPriceKey(variant.color, size.size)] = breakdown;
    }
  }
  return {
    ...base,
    promotionId: primary.id,
    promotionName: primary.name,
    campaignType: primary.campaignType,
    badgeText: primary.badgeText,
    badgeColor: primary.badgeColor,
    bannerColor: primary.bannerColor,
    featuredBadge: primary.featuredBadge,
    appliedPromotionIds: applied.map((promotion) => promotion.id),
    variantPrices,
  };
}

export async function attachPromotionPricing<T extends PromotionProductSource>(
  products: readonly T[],
  db: PromotionDb = prisma,
  now = new Date(),
): Promise<Array<T & { promotionPricing: ProductPromotionPricing | null }>> {
  const promotions = await loadActivePromotions(db, products, now);
  return products.map((product) => ({
    ...product,
    promotionPricing: pricingForProduct(product, promotions),
  }));
}

export interface PromotableOrderLine {
  productId: string;
  color: string;
  size: string;
  price: number;
  originalPrice?: number;
  promotionId?: string | null;
  promotionName?: string | null;
  promotionDiscountAmount?: number;
}

export async function applyPromotionsToOrderLines(
  tx: Prisma.TransactionClient,
  lines: PromotableOrderLine[],
): Promise<void> {
  const products = await tx.product.findMany({
    where: { id: { in: [...new Set(lines.map((line) => line.productId))] } },
    select: { id: true, categoryId: true, basePrice: true, variants: true },
  });
  const promotions = await loadActivePromotions(tx, products);
  const productMap = new Map(products.map((product) => [product.id, product]));
  const pricingMap = new Map(products.map((product) => [product.id, pricingForProduct(product, promotions)]));
  for (const line of lines) {
    const product = productMap.get(line.productId);
    const pricing = pricingMap.get(line.productId);
    const originalPrice = line.price;
    const canonicalColor = parseProductVariants(product?.variants ?? "[]")
      .find((variant) => variant.colorName === line.color || variant.color === line.color)?.color ?? line.color;
    const breakdown = pricing?.variantPrices[getVariantPriceKey(canonicalColor, line.size)]
      ?? (pricing && product
        ? calculatePrice(originalPrice, applicablePromotions(product, promotions))
        : null);
    line.originalPrice = originalPrice;
    line.price = breakdown?.finalPrice ?? originalPrice;
    line.promotionId = pricing?.promotionId ?? null;
    line.promotionName = pricing?.promotionName ?? null;
    line.promotionDiscountAmount = breakdown?.discountAmount ?? 0;
  }
}
