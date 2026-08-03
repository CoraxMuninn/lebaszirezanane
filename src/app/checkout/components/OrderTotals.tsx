"use client";

import { useCheckout } from "../CheckoutContext";
import { qualifiesForFreeShipping } from "@/lib/shippingConfig";
import { formatToman } from "@/lib/formatPrice";

/** Pricing breakdown rows inside the order summary panel. */
export default function OrderTotals() {
  const { totals, shippingQuote, shippingLoading } = useCheckout();
  if (!totals) return null;

  // A missing quote also yields `shippingCost === 0`, which previously rendered
  // a misleading "رایگان" before an address was chosen. Only call it free when
  // the server quote actually says so.
  const hasQuote = shippingQuote !== null;
  const isFreeShipping = hasQuote && shippingQuote.isFree;

  return (
    <div className="space-y-3 text-xs font-light text-[#6F6F6F]">
      <div className="flex justify-between gap-3">
        <span>جمع کل کالاها</span>
        <span className="font-semibold text-[#1A1A1A]">
          {formatToman(totals.subtotal)} تومان
        </span>
      </div>

      {totals.discountAmount > 0 && (
        <div className="flex justify-between gap-3 text-green-700">
          <span>تخفیف کسر شده</span>
          <span className="font-semibold">
            −{formatToman(totals.discountAmount)} تومان
          </span>
        </div>
      )}

      <div className="flex justify-between gap-3">
        <span>هزینه حمل و نقل</span>
        {shippingLoading ? (
          <span className="text-gray-400">در حال محاسبه...</span>
        ) : !hasQuote ? (
          <span className="text-left text-[#B97970]">پس از انتخاب آدرس محاسبه می‌شود</span>
        ) : isFreeShipping ? (
          <span className="font-semibold text-green-700">رایگان</span>
        ) : (
          <span className="font-semibold text-[#1A1A1A]">
            {formatToman(totals.shippingCost)} تومان
          </span>
        )}
      </div>

      {/* Reassure the customer when the free-shipping threshold unlocked it. */}
      {isFreeShipping && qualifiesForFreeShipping(totals.subtotal) && (
        <p className="border-r-2 border-green-600/40 bg-green-50/60 px-2.5 py-1.5 text-[10px] leading-5 text-green-800">
          سفارش شما شامل ارسال رایگان شد 🎉
        </p>
      )}

      <div className="flex items-end justify-between gap-3 border-t border-[#ECE7E3] pt-3 lg:pt-4 text-sm">
        <span className="font-semibold text-[#1A1A1A]">مبلغ نهایی فاکتور</span>
        <span className="font-serif text-lg font-bold text-[#1A1A1A]">
          {formatToman(totals.totalAmount)} تومان
        </span>
      </div>
    </div>
  );
}
