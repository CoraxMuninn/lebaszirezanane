"use client";

import { useMemo } from "react";
import { Truck } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { computeSubtotal } from "@/lib/pricing";
import { SHIPPING_CONFIG, getFreeShippingProgress } from "@/lib/shippingConfig";
import { formatToman } from "@/lib/formatPrice";

/**
 * Live "how far from free shipping" hint for the product page.
 *
 * Reads the cart from the existing `AppContext` (the app-wide cart source of
 * truth) and derives the subtotal with the shared `computeSubtotal()` helper —
 * the same function the cart page, checkout provider and server order APIs
 * use. No cart state is duplicated and no shipping cost is calculated here;
 * the real, province-aware shipping price is still resolved at checkout.
 *
 * Intentionally styled as a quiet, secondary strip so it never competes with
 * the price block or the Add to Cart button above it.
 */
export default function FreeShippingProgress() {
  const { cart, cartReady } = useApp();

  const progress = useMemo(
    () => getFreeShippingProgress(computeSubtotal(cart)),
    [cart],
  );

  // Until the cart has hydrated from storage/server the subtotal is 0, which
  // would briefly claim an empty cart for a returning shopper. Render the
  // reserved space instead so there is no layout shift when it resolves.
  if (!cartReady) {
    return <div className="min-h-11" aria-hidden="true" />;
  }

  const message = progress.qualified
    ? "تبریک! سفارش شما شامل ارسال رایگان است 🎉"
    : progress.isEmpty
      ? `با خرید بالای ${SHIPPING_CONFIG.freeShippingThresholdLabel}، ارسال رایگان می‌شود`
      : `فقط ${formatToman(progress.remaining)} تومان دیگر تا ارسال رایگان`;

  return (
    <div
      className={`sharp-corners flex items-center gap-2.5 border px-3 py-2.5 transition-colors ${
        progress.qualified
          ? "border-emerald-100 bg-emerald-50/60"
          : "border-[#ECE7E3] bg-[#FAF8F6]"
      }`}
      role="status"
      aria-live="polite"
    >
      <Truck
        size={15}
        aria-hidden="true"
        className={`shrink-0 ${progress.qualified ? "text-emerald-600" : "text-[#B97970]"}`}
      />

      <div className="min-w-0 flex-1 space-y-1.5">
        <p
          className={`text-[11px] font-semibold leading-5 ${
            progress.qualified ? "text-emerald-800" : "text-[#1A1A1A]"
          }`}
        >
          {message}
        </p>

        {/* Progress rail: only meaningful once the cart has some value. */}
        {!progress.isEmpty && (
          <div
            className="h-1 w-full overflow-hidden bg-[#ECE7E3]"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={progress.percentage}
            aria-label="پیشرفت تا ارسال رایگان"
          >
            <div
              className={`h-full transition-[width] duration-500 ease-out ${
                progress.qualified ? "bg-emerald-500" : "bg-[#D9A8A0]"
              }`}
              style={{ width: `${progress.percentage}%` }}
            />
          </div>
        )}
      </div>
    </div>
  );
}
