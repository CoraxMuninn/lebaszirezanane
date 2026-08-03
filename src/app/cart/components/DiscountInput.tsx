"use client";

import { AlertCircle, Ticket, Check } from "lucide-react";
import { useCart } from "../cartContext";

/**
 * Discount code section: shows the applied-code chip (with remove) or the
 * input + apply button, plus inline error / success messages. All state and
 * handlers are provided by `CartProvider`.
 */
export default function DiscountInput() {
  const {
    promoCode,
    setPromoCode,
    appliedDiscount,
    discountError,
    discountSuccess,
    checkingDiscount,
    handleApplyPromo,
    handleRemovePromo,
  } = useCart();

  return (
    <div className="border-t border-[#ECE7E3] pt-3 lg:pt-4">
      <h4 className="text-xs font-semibold text-[#1A1A1A] mb-2 flex items-center gap-1">
        <Ticket size={14} className="text-[#D9A8A0]" />
        کد تخفیف دارید؟
      </h4>

      {appliedDiscount ? (
        <div className="flex items-center justify-between bg-green-50 text-green-800 text-xs p-3 sharp-corners border border-green-100">
          <span className="flex items-center gap-1">
            <Check size={14} />
            کد <strong>{appliedDiscount.code}</strong> فعال است
          </span>
          <button
            onClick={handleRemovePromo}
            className="text-[10px] text-red-600 hover:underline cursor-pointer"
          >
            حذف کد
          </button>
        </div>
      ) : (
        <div className="flex items-center border border-[#ECE7E3] sharp-corners overflow-hidden">
          <input
            type="text"
            placeholder="مثال: WELCOME"
            value={promoCode}
            onChange={(e) => setPromoCode(e.target.value)}
            className="flex-grow bg-white text-right border-none" />
          <button
            onClick={handleApplyPromo}
            disabled={checkingDiscount || !promoCode.trim()}
            className="bg-[#1A1A1A] text-white text-xs px-4 py-2.5 hover:bg-[#D9A8A0] transition-colors disabled:bg-gray-300 cursor-pointer font-semibold"
          >
            {checkingDiscount ? "بررسی..." : "اعمال"}
          </button>
        </div>
      )}

      {discountError && (
        <p className="text-[10px] text-red-500 mt-1.5 flex items-center gap-1">
          <AlertCircle size={12} />
          {discountError}
        </p>
      )}

      {discountSuccess && (
        <p className="text-[10px] text-green-700 mt-1.5 font-medium">
          {discountSuccess}
        </p>
      )}
    </div>
  );
}
