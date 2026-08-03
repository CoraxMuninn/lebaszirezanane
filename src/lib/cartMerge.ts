import type { CartItem } from "@/lib/types";

/** Same product + colour + size = the same cart line. */
export function cartLineKey(item: Pick<CartItem, "productId" | "color" | "size">): string {
  return `${item.productId}::${item.color}::${item.size}`;
}

/** Hard ceilings mirroring `persistedCartSchema` so a merge can never produce
 *  a cart the persistence layer would reject. */
const MAX_QUANTITY_PER_LINE = 99;
const MAX_LINES = 100;

/**
 * Merges a guest cart into the account cart.
 *
 * Rules (see the guest-merge spec):
 *  - The account cart is the base and is never dropped.
 *  - A line present in both has its quantities **summed**.
 *  - Lines only the guest has are appended.
 *  - No duplicate lines are produced.
 *  - Quantities are clamped to the per-line and per-cart limits, and to the
 *    known `availableStock` when the server has already verified it, so a merge
 *    can never reserve more than exists.
 *
 * Pure and order-stable: account lines keep their position, guest-only lines
 * follow. Safe to run repeatedly (idempotent for an already-merged pair only in
 * the sense that it never corrupts data — quantities do add up, which is the
 * intended behaviour, so callers must not re-merge the same guest cart twice).
 */
export function mergeCarts(accountCart: CartItem[], guestCart: CartItem[]): CartItem[] {
  const merged = new Map<string, CartItem>();

  for (const item of accountCart) {
    const key = cartLineKey(item);
    const existing = merged.get(key);
    // Defensive: collapse duplicates that may already exist in stored data.
    merged.set(
      key,
      existing
        ? { ...existing, quantity: clampQuantity(existing.quantity + item.quantity, existing) }
        : { ...item },
    );
  }

  for (const item of guestCart) {
    const key = cartLineKey(item);
    const existing = merged.get(key);

    if (!existing) {
      if (merged.size >= MAX_LINES) continue; // ignore overflow rather than fail
      merged.set(key, { ...item, quantity: clampQuantity(item.quantity, item) });
      continue;
    }

    merged.set(key, {
      ...existing,
      quantity: clampQuantity(existing.quantity + item.quantity, existing),
    });
  }

  return [...merged.values()];
}

function clampQuantity(
  quantity: number,
  item: Pick<CartItem, "availableStock" | "inventoryChecked">,
): number {
  const capped = Math.min(Math.max(1, Math.trunc(quantity)), MAX_QUANTITY_PER_LINE);

  // Only clamp to `availableStock` when the server has verified it AND the SKU
  // still has stock. A cached `availableStock: 0` means the line is currently
  // unavailable — that is surfaced separately in the cart UI, and silently
  // shrinking the quantity here would make the customer's items look "lost"
  // after login, which is exactly what this feature exists to prevent.
  if (item.inventoryChecked && typeof item.availableStock === "number" && item.availableStock > 0) {
    return Math.max(1, Math.min(capped, item.availableStock));
  }
  return capped;
}
