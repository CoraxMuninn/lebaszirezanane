"use client";

import { AlertTriangle, ArrowLeft } from "lucide-react";
import { useCart } from "../cartContext";
import CartSummary from "./CartSummary";
import DiscountInput from "./DiscountInput";
import FreeShippingProgress from "@/components/product/FreeShippingProgress";
import { formatToman } from "@/lib/formatPrice";

/**
 * Left-column order summary panel: heading, pricing breakdown, discount
 * section, grand total and the checkout CTA. Pure composition of the
 * smaller pieces plus the grand-total / proceed button that bind to the
 * cart context.
 */
export default function OrderSummary() {
  const {
    totalAmount,
    inventoryChecking,
    hasInventoryIssues,
    handleProceedCheckout,
  } = useCart();

  return (
    <>
      <h3 className="font-bold text-sm text-[#1A1A1A] border-b border-[#ECE7E3] pb-2.5 mb-3 lg:pb-3 lg:mb-4">خلاصه پیش‌فاکتور</h3>

      <CartSummary />

      {/* Same component (and same threshold) as the product page, so the
          message can never disagree between the two surfaces. */}
      <div className="pt-3">
        <FreeShippingProgress />
      </div>

      <DiscountInput />

      {/* Grand Total */}
      <div className="border-t border-[#ECE7E3] pt-3 lg:pt-4 flex justify-between items-end">
        <span className="text-sm font-semibold text-[#1A1A1A]">مبلغ کالا پس از تخفیف</span>
        <span className="text-lg lg:text-xl font-bold text-[#1A1A1A] font-serif">
          {formatToman(totalAmount)} تومان
        </span>
      </div>

      {/* Proceed Button */}
      <div className="space-y-2 pt-2">
        {hasInventoryIssues && (
          <p className="flex items-start gap-1.5 border border-[#E7D5D1] bg-white p-2.5 text-[10px] leading-5 text-[#8B4F49]">
            <AlertTriangle size={13} className="mt-0.5 shrink-0" />
            برای ادامه، کالای ناموجود را حذف یا تعداد آن را با موجودی فعلی هماهنگ کنید.
          </p>
        )}
        <button
          onClick={handleProceedCheckout}
          disabled={inventoryChecking || hasInventoryIssues}
          className="w-full bg-[#1A1A1A] text-white py-3 lg:py-3.5 text-xs font-semibold hover:bg-[#D9A8A0] transition-colors sharp-corners flex items-center justify-center gap-2 cursor-pointer disabled:cursor-not-allowed disabled:bg-[#DED7D3]"
        >
          {inventoryChecking ? "در حال بررسی موجودی..." : "ادامه جهت ثبت سفارش و تسویه حساب"}
          {!inventoryChecking && <ArrowLeft size={14} className="mr-1 rotate-180" />}
        </button>
      </div>

      <p className="text-[10px] text-gray-400 text-center leading-normal pt-2 font-light">
        * مالیات بر ارزش افزوده و کلیه عوارض کالا از پیش روی قیمت‌ها محاسبه شده است و نیازی به پرداخت هزینه اضافه نیست.
      </p>
    </>
  );
}
