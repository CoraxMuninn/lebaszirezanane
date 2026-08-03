import Link from "next/link";
import { ShoppingBag } from "lucide-react";

/**
 * Empty-cart state shown when the cart has no items. Preserves the original
 * copy, styling, RTL layout and CTA routing to /shop.
 */
export default function EmptyCart() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-8 md:py-16 lg:py-24 text-center" dir="rtl">
      <div className="bg-[#FAF8F6] border border-[#ECE7E3] p-6 sm:p-8 md:p-10 lg:p-12 sharp-corners space-y-4 lg:space-y-6">
        <ShoppingBag size={64} className="mx-auto size-12 text-gray-200 lg:size-16" />
        <h1 className="text-xl lg:text-2xl font-light text-[#1A1A1A] font-serif">سبد خرید شما خالی است</h1>
        <p className="text-xs text-[#6F6F6F] max-w-sm mx-auto leading-relaxed font-light">
          به نظر می‌رسد هنوز هیچ محصولی را به سبد خود اضافه نکرده‌اید. همین حالا می‌توانید از بین کلکسیون‌های ظریف ما خرید خود را شروع کنید.
        </p>
        <div className="pt-2 lg:pt-4">
          <Link
            href="/shop"
            className="inline-flex w-full sm:w-auto justify-center items-center bg-[#1A1A1A] text-white text-xs font-semibold px-8 py-3.5 min-h-11 lg:py-4 lg:min-h-12 sharp-corners hover:bg-[#D9A8A0] transition-colors touch-press"
          >
            بازگشت به فروشگاه و خرید
          </Link>
        </div>
      </div>
    </div>
  );
}
