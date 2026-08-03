import type { ProductVariant, ProductVariantSize } from "@/lib/types";
import { INVENTORY_CONFIG, type StockLevel } from "@/lib/inventoryConfig";
import { resolveProductColor, toStoredProductColor } from "@/lib/productColors";

export const PRODUCT_FALLBACK_IMAGE = "/images/bra-luxury.jpg";

export function getStockLevel(stock: number): StockLevel {
  const { criticalMax, lowMax, attentionMax } = INVENTORY_CONFIG.stockThresholds;
  if (stock > attentionMax) return "healthy";
  if (stock > lowMax) return "attention";
  if (stock > criticalMax) return "low";
  return "critical";
}

export type ProductStockStatus = "available" | "low" | "out";

/** Three-state status used by inventory operations and its admin filters. */
export function getProductStockStatus(stock: number): ProductStockStatus {
  if (stock <= 0) return "out";
  return stock <= INVENTORY_CONFIG.stockThresholds.attentionMax ? "low" : "available";
}

export type StorefrontStockUrgency = "unavailable" | "urgent" | "available";

/** Shared storefront urgency rule for the currently selected physical SKU. */
export function getStorefrontStockUrgency(stock: number): StorefrontStockUrgency {
  if (stock <= 0) return "unavailable";
  return stock <= INVENTORY_CONFIG.storefrontUrgencyMax ? "urgent" : "available";
}

export function countInventorySkus(variants: readonly ProductVariant[]): {
  available: number;
  total: number;
} {
  let available = 0;
  let total = 0;
  for (const variant of variants) {
    for (const size of variant.sizes) {
      total += 1;
      if (size.stock > 0) available += 1;
    }
  }
  return { available, total };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function normalizeSize(value: unknown): ProductVariantSize | null {
  if (!isRecord(value) || typeof value.size !== "string") return null;

  const rawStock = typeof value.stock === "number" ? value.stock : Number(value.stock ?? 0);
  const stock = Number.isInteger(rawStock) && rawStock >= 0 ? rawStock : 0;
  const rawPrice = value.priceOverride;
  const priceOverride =
    typeof rawPrice === "number" && Number.isInteger(rawPrice) && rawPrice >= 0
      ? rawPrice
      : null;

  return {
    size: value.size,
    stock,
    sku: typeof value.sku === "string" ? value.sku : "",
    priceOverride,
  };
}

function normalizeVariant(value: unknown): ProductVariant | null {
  if (!isRecord(value) || typeof value.color !== "string") return null;

  const sizes = Array.isArray(value.sizes)
    ? value.sizes.map(normalizeSize).filter((size): size is ProductVariantSize => size !== null)
    : [];
  const images = Array.isArray(value.images)
    ? value.images.filter((image): image is string => typeof image === "string")
    : [];

  const resolvedColor = resolveProductColor(
    typeof value.colorKey === "string" ? value.colorKey : value.color,
  );

  return {
    color: resolvedColor?.key ?? value.color,
    colorName: typeof value.colorName === "string" ? value.colorName : value.color,
    ...(resolvedColor ? toStoredProductColor(resolvedColor) : {}),
    images,
    sizes,
  };
}

/** Parse the legacy JSON inventory matrix without throwing in render paths. */
export function parseProductVariants(value: string | unknown): ProductVariant[] {
  try {
    const parsed = typeof value === "string" ? (JSON.parse(value) as unknown) : value;
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map(normalizeVariant)
      .filter((variant): variant is ProductVariant => variant !== null);
  } catch {
    return [];
  }
}

/** Product-level physical inventory derived from all color/size SKUs. */
export function calculateProductStock(variants: readonly ProductVariant[]): number {
  return variants.reduce(
    (productTotal, variant) =>
      productTotal + variant.sizes.reduce((variantTotal, size) => variantTotal + size.stock, 0),
    0,
  );
}

export function calculateProductStockFromJson(variants: string): number {
  return calculateProductStock(parseProductVariants(variants));
}

export interface ProductInventorySource {
  stock: number;
  variants: string | readonly ProductVariant[];
}

export interface InventorySelection {
  variant: ProductVariant;
  size: ProductVariantSize;
}

/** Whether a color contains at least one physically available SKU. */
export function isInventoryVariantAvailable(variant: ProductVariant): boolean {
  return variant.sizes.some((size) => size.stock > 0);
}

/** Whether the inventory matrix contains at least one physically available SKU. */
export function hasAvailableInventory(
  variants: string | readonly ProductVariant[],
): boolean {
  const parsed = typeof variants === "string" ? parseProductVariants(variants) : variants;
  return parsed.some(isInventoryVariantAvailable);
}

/**
 * Product-level storefront availability. Product.stock is the indexed,
 * server-maintained aggregate; checking the SKU matrix as well fails closed if
 * legacy or malformed data ever drifts out of sync.
 */
export function isProductAvailable(product: ProductInventorySource): boolean {
  return product.stock > 0 && hasAvailableInventory(product.variants);
}

/** Canonical color/size lookup shared by storefront and order validation. */
export function findInventorySelection(
  variants: string | readonly ProductVariant[],
  color: string,
  size: string,
): InventorySelection | null {
  const parsed = typeof variants === "string" ? parseProductVariants(variants) : variants;
  const variant = parsed.find(
    (candidate) => candidate.color === color || candidate.colorName === color,
  );
  const selectedSize = variant?.sizes.find((candidate) => candidate.size === size);
  return variant && selectedSize ? { variant, size: selectedSize } : null;
}

/** First physically available SKU, used by all quick-add entry points. */
export function findFirstAvailableInventorySelection(
  variants: string | readonly ProductVariant[],
): InventorySelection | null {
  const parsed = typeof variants === "string" ? parseProductVariants(variants) : variants;
  for (const variant of parsed) {
    const size = variant.sizes.find((candidate) => candidate.stock > 0);
    if (size) return { variant, size };
  }
  return null;
}

export type CartInventoryState = "checking" | "unavailable" | "insufficient" | "available";

/** Shared interpretation of server-refreshed cart inventory metadata. */
export function getCartInventoryState(input: {
  inventoryChecked?: boolean;
  availableStock?: number;
  quantity: number;
}): CartInventoryState {
  if (!input.inventoryChecked) return "checking";
  const availableStock = input.availableStock ?? 0;
  if (availableStock <= 0) return "unavailable";
  if (input.quantity > availableStock) return "insufficient";
  return "available";
}

export function getProductMainImage(variants: string | readonly ProductVariant[]): string {
  const parsed = typeof variants === "string" ? parseProductVariants(variants) : variants;
  return parsed.find((variant) => variant.images.length > 0)?.images[0] ?? PRODUCT_FALLBACK_IMAGE;
}

export function getVariantPriceKey(color: string, size: string): string {
  return `${color}\u001f${size}`;
}

export function getInventoryItemKey(productId: string, color: string, size: string): string {
  return `${productId}\u001f${getVariantPriceKey(color, size)}`;
}

/** Stable category color independent of query/order changes. */
export function getCategoryInventoryColor(categorySlug: string): string {
  const configuredColor = INVENTORY_CONFIG.categoryColorBySlug[categorySlug];
  if (configuredColor) return configuredColor;

  let hash = 0;
  for (const character of categorySlug) {
    hash = (hash * 31 + (character.codePointAt(0) ?? 0)) >>> 0;
  }
  const colors = INVENTORY_CONFIG.categoryFallbackColors;
  return colors[hash % colors.length];
}
