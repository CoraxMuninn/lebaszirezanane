/**
 * THE single source of truth for the free-shipping rule.
 *
 * Every surface that mentions, calculates or displays free shipping reads the
 * threshold from here:
 *
 *   - Product page hint          (`components/product/FreeShippingProgress`)
 *   - Cart page hint             (same component)
 *   - Checkout shipping summary  (via the quote below)
 *   - Shipping quote API         (`lib/shipping.ts` → `calculateShippingQuote`)
 *   - Order creation             (same quote function, server-side)
 *   - Admin shipping settings UI (`admin/components/ShippingSettingsTab`)
 *
 * Province-specific *prices*, zones, delivery estimates and enable/disable
 * flags all still come from the database — only the free-shipping threshold is
 * global, so a customer can never be promised free shipping on the product page
 * and then be charged for it at checkout.
 */
export const SHIPPING_CONFIG = Object.freeze({
  /** Global free-shipping threshold in Toman. Applies to every zone. */
  freeShippingThreshold: 1_000_000,
  /** Human label for the threshold, used in the "empty cart" copy. */
  freeShippingThresholdLabel: "۱ میلیون تومان",
});

/** Convenience re-export so callers can avoid reaching into the object. */
export const FREE_SHIPPING_THRESHOLD = SHIPPING_CONFIG.freeShippingThreshold;

/**
 * THE single source of truth for shipping *prices*.
 *
 * Shipping cost is a flat rate that depends only on the destination province,
 * so the storefront, checkout quote and order creation can never disagree:
 *   - Tehran province          -> 100,000 Toman
 *   - every other city/province -> 150,000 Toman
 *
 * These values are fixed by the business rule and are shared by the server-side
 * quote (`lib/shipping.ts`) and the admin settings UI
 * (`admin/components/ShippingSettingsTab`).
 */
export const SHIPPING_PRICES = Object.freeze({
  /** Flat rate for orders delivered inside Tehran province (Toman). */
  tehran: 100_000,
  /** Flat rate for every province/city outside Tehran (Toman). */
  other: 150_000,
});

/**
 * Authoritative default shipping price for a destination province.
 *
 * Used as the fallback when no matching shipping zone is configured for the
 * province. Normalises Persian/Arabic letter variants so "تهران" typed with a
 * differing "ي"/"ك" still resolves to the Tehran rate.
 */
export function flatShippingPrice(province: string): number {
  const normalized = province
    .normalize("NFKC")
    .replace(/ي/g, "ی")
    .replace(/ك/g, "ک")
    .trim();
  return normalized === "تهران" ? SHIPPING_PRICES.tehran : SHIPPING_PRICES.other;
}

/**
 * Authoritative free-shipping decision for a given subtotal.
 *
 * Used by BOTH the storefront progress UI and the server-side shipping quote,
 * so the message and the charged amount can never disagree.
 */
export function qualifiesForFreeShipping(subtotal: number): boolean {
  const safeSubtotal = Number.isFinite(subtotal) ? Math.max(0, subtotal) : 0;
  return safeSubtotal >= SHIPPING_CONFIG.freeShippingThreshold;
}

export interface FreeShippingProgress {
  /** Cart subtotal in Toman (never negative). */
  subtotal: number;
  /** The threshold this progress was measured against. */
  threshold: number;
  /** Toman still required to unlock free shipping. Never negative. */
  remaining: number;
  /** True once the subtotal reaches or exceeds the threshold. */
  qualified: boolean;
  /** Completion ratio as a whole percentage, clamped to 0..100. */
  percentage: number;
  /** True when the cart has no value yet (shows the introductory copy). */
  isEmpty: boolean;
}

/**
 * Derives free-shipping progress from an already-computed cart subtotal.
 *
 * Pure and side-effect free: it deliberately does not read cart state or
 * recompute a subtotal, so it can never drift from `computeSubtotal()` in
 * `src/lib/pricing.ts` (the single source of truth shared by the cart page,
 * checkout provider and server order APIs).
 */
export function getFreeShippingProgress(
  subtotal: number,
  threshold: number = SHIPPING_CONFIG.freeShippingThreshold,
): FreeShippingProgress {
  // Guard against NaN/negative/non-finite input so the UI can never render a
  // negative remaining amount or an out-of-range progress bar.
  const safeSubtotal = Number.isFinite(subtotal) ? Math.max(0, subtotal) : 0;
  const safeThreshold = Number.isFinite(threshold) && threshold > 0 ? threshold : 0;

  if (safeThreshold <= 0) {
    return {
      subtotal: safeSubtotal,
      threshold: 0,
      remaining: 0,
      qualified: true,
      percentage: 100,
      isEmpty: safeSubtotal <= 0,
    };
  }

  const qualified = safeSubtotal >= safeThreshold;

  // Floor (rather than round) below the threshold so a subtotal that is a
  // rounding hair short — e.g. ۹۹۹٬۹۹۹ — never renders a full 100% bar next to
  // a "you still need more" message.
  const percentage = qualified
    ? 100
    : Math.min(99, Math.max(0, Math.floor((safeSubtotal / safeThreshold) * 100)));

  return {
    subtotal: safeSubtotal,
    threshold: safeThreshold,
    remaining: qualified ? 0 : safeThreshold - safeSubtotal,
    qualified,
    percentage,
    isEmpty: safeSubtotal <= 0,
  };
}
