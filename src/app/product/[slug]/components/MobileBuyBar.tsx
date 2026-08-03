"use client";

import { useEffect, useState } from "react";
import { LoaderCircle, PackageX, ShoppingBag, Sparkles } from "lucide-react";
import { useProduct } from "../ProductContext";
import { formatToman, formatCount } from "@/lib/formatPrice";

/** Mobile-only, compositor-animated conversion bar above the bottom navigation. */
export default function MobileBuyBar() {
  const {
    currentPrice,
    originalPrice,
    promotionDiscountAmount,
    productAvailable,
    canPurchase,
    cartReadyForPurchase,
    selectedSize,
    stockUrgency,
    maxStock,
    handleAddToCart,
  } = useProduct();
  const [show, setShow] = useState(false);

  useEffect(() => {
    const target = document.getElementById("product-main-cta");
    if (!target || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      ([entry]) => setShow(!entry.isIntersecting),
      { rootMargin: "-56px 0px 0px 0px" },
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, []);

  const outOfStock = !productAvailable;
  const loading = productAvailable && !cartReadyForPurchase;
  /** Only a size choice is missing — recoverable, so keep the button live. */
  const needsSizeSelection = productAvailable && cartReadyForPurchase && !canPurchase;
  const disabled = loading || outOfStock;

  /**
   * Mirrors the desktop panel: reuse the context's existing Persian validation
   * toast and scroll the size selector into view instead of presenting a dead
   * grey button the shopper cannot act on.
   */
  const handlePress = () => {
    handleAddToCart();
    if (needsSizeSelection) {
      document
        .getElementById("product-size-selector")
        ?.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  };

  return (
    <div
      dir="rtl"
      aria-hidden={!show}
      inert={!show}
      className={`fixed inset-x-0 bottom-16 z-30 flex items-center gap-2.5 border-t border-[#E5DFDB] bg-white/95 px-3 py-2 shadow-[0_-12px_30px_-24px_rgba(26,26,26,0.5)] backdrop-blur-xl transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] will-change-transform md:hidden ${
        show ? "translate-y-0" : "translate-y-[150%]"
      }`}
      style={{ marginBottom: "env(safe-area-inset-bottom)" }}
    >
      <div className="min-w-0 shrink-0">
        {promotionDiscountAmount > 0 && (
          <div className="mb-0.5 flex items-center gap-1 text-[8px] font-semibold text-emerald-700">
            <Sparkles size={9} />
            <del className="text-gray-400">{formatToman(originalPrice)}</del>
          </div>
        )}
        <strong className="price-fa flex items-baseline gap-1 whitespace-nowrap text-sm text-[#B97970]">
          <span>{formatToman(currentPrice)}</span>
          <span className="font-sans text-[9px] font-medium tracking-normal text-[#6F6F6F]">تومان</span>
        </strong>
        {stockUrgency === "urgent" && selectedSize && (
          <span className="mt-0.5 block text-[8px] font-semibold text-amber-700">
            فقط {formatCount(maxStock)} عدد باقی مانده
          </span>
        )}
      </div>

      <button
        type="button"
        onClick={handlePress}
        disabled={disabled}
        aria-busy={loading}
        className={`touch-press flex h-11 flex-1 items-center justify-center gap-2 px-3 text-[11px] font-semibold shadow-lg transition-colors disabled:cursor-not-allowed disabled:bg-[#DED7D3] disabled:text-white disabled:shadow-none ${
          needsSizeSelection
            ? "border border-[#D9A8A0] bg-white text-[#B97970] active:bg-[#FAF8F6]"
            : "bg-[#1A1A1A] text-white active:bg-[#B97970]"
        }`}
      >
        {outOfStock ? (
          <><PackageX size={15} aria-hidden="true" /> ناموجود</>
        ) : loading ? (
          <><LoaderCircle size={15} className="animate-spin" aria-hidden="true" /> آماده‌سازی...</>
        ) : needsSizeSelection ? (
          "انتخاب سایز"
        ) : (
          <><ShoppingBag size={15} aria-hidden="true" /> افزودن به سبد</>
        )}
      </button>
    </div>
  );
}
