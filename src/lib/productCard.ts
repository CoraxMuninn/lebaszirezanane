import type { ProductVariant } from "@/lib/types";
import {
  getProductMainImage,
  findFirstAvailableInventorySelection,
  parseProductVariants,
} from "@/lib/inventory";

/** Safe parse of the JSON `variants` inventory column. */
export function parseVariantsSafe(variants: string): ProductVariant[] {
  return parseProductVariants(variants);
}

/** First available product image, with brand fallback. */
export function getMainImage(variants: string): string {
  return getProductMainImage(variants);
}

export interface FirstSelection {
  color: string;
  colorKey: string;
  size: string;
  image: string;
  price: number;
  availableStock: number;
}

/** First purchasable color/size/image/price combination for quick-add. */
export function getFirstSelection(variants: string, basePrice: number): FirstSelection | null {
  const selection = findFirstAvailableInventorySelection(variants);
  if (!selection) return null;

  return {
    color: selection.variant.colorName || selection.variant.color,
    colorKey: selection.variant.color,
    size: selection.size.size,
    image: selection.variant.images[0] || getProductMainImage(variants),
    price: selection.size.priceOverride ?? basePrice,
    availableStock: selection.size.stock,
  };
}
