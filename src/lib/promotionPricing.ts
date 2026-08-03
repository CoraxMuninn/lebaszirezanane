import { getVariantPriceKey } from "@/lib/inventory";
import type { PriceBreakdown, ProductPromotionPricing } from "@/lib/types";

export function calculatePromotionPrice(
  originalPrice: number,
  promotion: { discountType: string; value: number },
): PriceBreakdown {
  const discountAmount = promotion.discountType === "Percent"
    ? Math.min(originalPrice, Math.round((originalPrice * promotion.value) / 100))
    : Math.min(originalPrice, promotion.value);
  const finalPrice = Math.max(0, originalPrice - discountAmount);
  return {
    originalPrice,
    discountAmount,
    finalPrice,
    percentageSaved: originalPrice > 0 ? Math.round((discountAmount / originalPrice) * 100) : 0,
  };
}

export function getPromotionVariantPrice(
  pricing: ProductPromotionPricing | null | undefined,
  color: string,
  size: string,
): PriceBreakdown | null {
  return pricing?.variantPrices[getVariantPriceKey(color, size)] ?? null;
}
