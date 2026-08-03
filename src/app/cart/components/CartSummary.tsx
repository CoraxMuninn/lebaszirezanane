"use client";

import { useCart } from "../cartContext";
import { qualifiesForFreeShipping } from "@/lib/shippingConfig";
import { formatToman } from "@/lib/formatPrice";

/**
 * Pricing breakdown rows inside the order summary: subtotal, applied discount,
 * shipping cost (with the free-shipping progress hint). Consumes the derived
 * pricing values from `CartProvider`.
 */
export default function CartSummary() {
  const { subtotal, discountAmount, totalQuantity } = useCart();

  return (
    <div className="space-y-3 lg:space-y-3.5 text-xs text-[#6F6F6F] font-light">
      <div className="flex justify-between">
        <span>مجموع اقلام ({totalQuantity} عدد)</span>
        <span className="text-[#1A1A1A] font-semibold">{formatToman(subtotal)} تومان</span>
      </div>

      {discountAmount > 0 && (
        <div className="flex justify-between text-green-700">
          <span>تخفیف اعمال شده</span>
          <span className="font-semibold">-{formatToman(discountAmount)} تومان</span>
        </div>
      )}

      <div className="flex justify-between gap-3 border-t border-[#ECE7E3]/40 pt-3">
        <span>هزینه ارسال</span>
        {qualifiesForFreeShipping(subtotal) ? (
          <span className="font-semibold text-green-700">رایگان</span>
        ) : (
          <span className="text-left font-semibold text-[#B97970]">پس از انتخاب استان محاسبه می‌شود</span>
        )}
      </div>
    </div>
  );
}
