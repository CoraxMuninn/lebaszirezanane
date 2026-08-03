"use client";

import { AlertTriangle, CreditCard } from "lucide-react";
import { useCheckout } from "../CheckoutContext";
import { useApp } from "@/context/AppContext";
import OrderItems from "./OrderItems";
import OrderTotals from "./OrderTotals";
import ShippingSummaryCard from "./ShippingSummaryCard";

/** Left (visual) order-review panel: mini cart, totals, pay button, note. */
export default function OrderSummary() {
  const {
    loading,
    shippingLoading,
    shippingQuote,
    inventoryChecking,
    hasInventoryIssues,
    handleCheckoutSubmit,
  } = useCheckout();
  const { cart } = useApp();

  return (
    <div className="lg:col-span-4 bg-[#FAF8F6] border border-[#ECE7E3] p-4 lg:p-6 sharp-corners space-y-4 lg:space-y-6">
      <h3 className="font-bold text-sm text-[#1A1A1A] border-b border-[#ECE7E3] pb-3">تایید پیش فاکتور سفارش</h3>

      {/* Miniature Cart Items */}
      <OrderItems />

      <ShippingSummaryCard />

      {/* Pricing totals block */}
      <OrderTotals />

      {/* Proceed Button */}
      <div className="space-y-2 pt-2">
        {hasInventoryIssues && (
          <p className="flex items-start gap-1.5 border border-[#E7D5D1] bg-white p-2.5 text-[10px] leading-5 text-[#8B4F49]">
            <AlertTriangle size={13} className="mt-0.5 shrink-0" />
            موجودی یک یا چند قلم تغییر کرده است؛ برای اصلاح سبد خرید بازگردید.
          </p>
        )}
        <button
          onClick={handleCheckoutSubmit}
          disabled={loading || shippingLoading || !shippingQuote || cart.length === 0 || inventoryChecking || hasInventoryIssues}
          className="w-full bg-[#1A1A1A] text-white py-3 lg:py-3.5 text-xs font-semibold hover:bg-[#D9A8A0] transition-colors sharp-corners flex items-center justify-center gap-2 cursor-pointer disabled:cursor-not-allowed disabled:bg-gray-300"
        >
          <CreditCard size={16} />
          {inventoryChecking
            ? "در حال بررسی موجودی..."
            : shippingLoading
              ? "در حال محاسبه ارسال..."
              : loading
                ? "در حال ثبت سفارش..."
                : "تایید سفارش و پرداخت آنلاین زرین‌پال"}
        </button>
      </div>

      <p className="text-[9px] text-gray-400 text-center leading-normal pt-2 font-light">
        * با کلیک روی دکمه بالا، سفارش شما به عنوان در حال انتظار انبار ثبت شده و جهت تصفیه مالی به درگاه امن زرین‌پال هدایت خواهید شد.
      </p>
    </div>
  );
}
