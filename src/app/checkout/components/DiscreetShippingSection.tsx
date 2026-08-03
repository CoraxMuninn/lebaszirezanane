"use client";

import { Truck } from "lucide-react";
import { useCheckout } from "../CheckoutContext";
import CheckoutSection from "./shared/CheckoutSection";

/** Order privacy / discreet-shipping option section. */
export default function DiscreetShippingSection() {
  const { discreetShipping, setDiscreetShipping } = useCheckout();

  return (
    <CheckoutSection
      title="حریم خصوصی و حراست بسته‌بندی (Discreet Shipping)"
      icon={<Truck size={18} className="text-[#D9A8A0]" />}
    >
      <p className="text-xs text-[#6F6F6F] leading-relaxed">
        جهت حفظ کامل حریم خصوصی شما، البسه زیر به صورت پیش‌فرض در پاکت‌های نود مات ضخیم و بدون هیچگونه لوگو، عنوان، هولوگرام یا نامی از دسته محصول ارسال خواهند شد.
      </p>

      <div className="p-3.5 lg:p-4 bg-[#FAF8F6] border border-[#ECE7E3] sharp-corners">
        <label className="flex items-start gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={discreetShipping}
            onChange={(e) => setDiscreetShipping(e.target.checked)}
            className="w-4 h-4 accent-[#D9A8A0] border-[#ECE7E3] mt-0.5"
            style={{ borderRadius: "0px" }}
          />
          <div className="flex flex-col space-y-1">
            <span className="text-xs font-semibold text-[#1A1A1A]">درخواست صدور فاکتور محرمانه چاپی</span>
            <span className="text-[10px] text-[#6F6F6F] leading-relaxed">
              با فعال کردن این گزینه، برگه کاغذ فاکتور فیزیکی همراه با مرسوله نیز کاملاً عمومی صادر شده و نام اقلام به عنوان «البسه عمومی» قید خواهد شد.
            </span>
          </div>
        </label>
      </div>
    </CheckoutSection>
  );
}
