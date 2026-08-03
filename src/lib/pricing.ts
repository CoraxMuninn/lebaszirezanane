/** Shared environment-agnostic product/coupon pricing primitives. Amounts are Toman. */
export interface PricedItem {
  price?: number;
  quantity?: number;
}

export interface DiscountLike {
  type: string;
  value: number;
  minimumPurchaseAmount?: number;
}

export function computeSubtotal(items: PricedItem[]): number {
  return items.reduce(
    (total, item) => total + (item.price ?? 0) * (item.quantity ?? 0),
    0,
  );
}

export function computeDiscountAmount(
  subtotal: number,
  discount: DiscountLike | null | undefined,
): number {
  if (!discount || subtotal <= 0) return 0;
  if (subtotal < (discount.minimumPurchaseAmount ?? 0)) return 0;
  const amount = discount.type === "Percent"
    ? Math.round((subtotal * discount.value) / 100)
    : discount.type === "Fixed"
      ? discount.value
      : 0;
  return Math.min(subtotal, Math.max(0, amount));
}
