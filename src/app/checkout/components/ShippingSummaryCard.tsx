"use client";

import { CheckCircle2, Truck } from "lucide-react";
import { useCheckout } from "../CheckoutContext";
import { formatToman } from "@/lib/formatPrice";

export default function ShippingSummaryCard() {
  const { shippingQuote, shippingLoading } = useCheckout();
  if (shippingLoading) {
    return <div className="h-28 animate-pulse border border-[#ECE7E3] bg-white/70" aria-label="در حال محاسبه ارسال" />;
  }
  if (!shippingQuote) {
    return <div className="border border-dashed border-[#D9A8A0] bg-white p-3 text-[10px] text-gray-500">برای مشاهده هزینه ارسال، یک آدرس انتخاب کنید.</div>;
  }
  return (
    <div className="shipping-summary-enter border border-[#ECE7E3] bg-white p-3 text-[10px]">
      <div className="mb-2 flex items-center justify-between"><strong className="flex items-center gap-1"><Truck size={14} className="text-[#B97970]" />خلاصه ارسال</strong>{shippingQuote.isFree && <span className="flex items-center gap-1 bg-green-50 px-2 py-0.5 text-green-700"><CheckCircle2 size={10} />رایگان</span>}</div>
      <dl className="grid grid-cols-2 gap-x-3 gap-y-2 text-gray-500">
        <div><dt>استان</dt><dd className="font-semibold text-[#1A1A1A]">{shippingQuote.province}</dd></div>
        <div><dt>روش</dt><dd className="font-semibold text-[#1A1A1A]">{shippingQuote.methodName}</dd></div>
        <div><dt>هزینه</dt><dd className="font-semibold text-[#1A1A1A]">{formatToman(shippingQuote.shippingPrice)} تومان</dd></div>
        <div><dt>زمان تحویل</dt><dd className="font-semibold text-[#1A1A1A]">{shippingQuote.estimatedDeliveryText}</dd></div>
      </dl>
    </div>
  );
}
