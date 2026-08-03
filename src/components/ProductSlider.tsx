"use client";

import FadeImage from "@/components/FadeImage";
import QuickAddButton from "@/components/QuickAddButton";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import useEmblaCarousel from "embla-carousel-react";
import Autoplay from "embla-carousel-autoplay";
import {
  ChevronLeft,
  ChevronRight,
  Star,
  ShoppingBag,
  Eye,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import type { StorefrontProduct } from "@/lib/types";
import {
  getProductMainImage,
  isInventoryVariantAvailable,
  isProductAvailable,
  parseProductVariants,
} from "@/lib/inventory";
import { getFirstSelection } from "@/lib/productCard";
import { resolveProductVariantColor } from "@/lib/productColors";
import { getPromotionVariantPrice } from "@/lib/promotionPricing";
import ColorSwatch from "@/components/product/ColorSwatch";
import OutOfStockBadge from "@/components/product/OutOfStockBadge";
import { formatToman } from "@/lib/formatPrice";

interface ProductSliderProps {
  products: StorefrontProduct[];
  isBestSeller?: boolean;
  /** Accessible name for the carousel region (e.g. the section title). */
  ariaLabel?: string;
  /** When false, autoplay is disabled. Default true. */
  autoplay?: boolean;
}

/** Auto-slide cadence: one step every 4 seconds (product requirement). */
const AUTOPLAY_DELAY_MS = 4000;
/**
 * Embla transition duration (a normalized speed factor, not milliseconds).
 * ~30 yields the slow, eased glide used by e-commerce carousels.
 */
const TRANSITION_DURATION = 30;

/**
 * Production carousel built on Embla (used by shadcn/ui, Vercel Commerce…).
 *
 * - True infinite loop: Embla repositions slides with transforms — there are
 *   no DOM clones and no visible reset when the last slide wraps around.
 * - Autoplay steps every 4s, pauses on hover/focus/drag and resumes on its
 *   own (`stopOnInteraction: false`), and is disabled entirely for users with
 *   `prefers-reduced-motion`.
 * - Native drag/swipe with momentum on touch devices; RTL-aware.
 * - Fixed slide basis + fixed image aspect ratios ⇒ zero layout shift while
 *   images stream in.
 */
export default function ProductSlider({
  products,
  isBestSeller = false,
  ariaLabel,
  autoplay = true,
}: ProductSliderProps) {
  const { addToCart, cartReady } = useApp();
  const canLoop = products.length > 1;

  // A stable plugin instance across re-renders.
  const autoplayPlugin = useMemo(
    () =>
      Autoplay({
        delay: AUTOPLAY_DELAY_MS,
        stopOnInteraction: false, // resume after drag / arrow press
        stopOnMouseEnter: true, // pause while the cursor inspects a card
        stopOnFocusIn: true, // pause for keyboard users inside the rail
      }),
    [],
  );

  const [emblaRef, emblaApi] = useEmblaCarousel(
    {
      loop: canLoop,
      align: "start",
      direction: "rtl",
      duration: TRANSITION_DURATION,
      skipSnaps: false,
    },
    canLoop && autoplay !== false ? [autoplayPlugin] : [],
  );

  const [selectedIndex, setSelectedIndex] = useState(0);
  const [snapCount, setSnapCount] = useState(0);

  // Keep dot state in sync + honour reduced-motion preferences.
  useEffect(() => {
    if (!emblaApi) return;

    const onSelect = () => setSelectedIndex(emblaApi.selectedScrollSnap());
    const onReInit = () => {
      setSnapCount(emblaApi.scrollSnapList().length);
      onSelect();
    };

    onReInit();
    emblaApi.on("select", onSelect);
    emblaApi.on("reInit", onReInit);

    // Respect users who prefer reduced motion: no autoplay at all.
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const applyMotionPref = () => {
      const plugin = emblaApi.plugins()?.autoplay;
      if (!plugin) return;
      if (mq.matches) plugin.stop();
      else plugin.play();
    };
    applyMotionPref();
    mq.addEventListener("change", applyMotionPref);

    return () => {
      emblaApi.off("select", onSelect);
      emblaApi.off("reInit", onReInit);
      mq.removeEventListener("change", applyMotionPref);
    };
  }, [emblaApi]);

  const scrollPrev = useCallback(() => emblaApi?.scrollPrev(), [emblaApi]);
  const scrollNext = useCallback(() => emblaApi?.scrollNext(), [emblaApi]);
  const scrollTo = useCallback(
    (i: number) => emblaApi?.scrollTo(i),
    [emblaApi],
  );

  const handleQuickAdd = (product: StorefrontProduct, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!cartReady) {
      toast.info("سبد خرید در حال همگام‌سازی است؛ چند لحظه صبر کنید.");
      return;
    }
    if (!isProductAvailable(product)) {
      toast.error("این محصول در حال حاضر موجود نیست.");
      return;
    }
    const selection = getFirstSelection(product.variants, product.basePrice);
    if (!selection) {
      toast.error("هیچ رنگ و سایز قابل سفارشی برای این محصول باقی نمانده است.");
      return;
    }
    const promoted = getPromotionVariantPrice(
      product.promotionPricing,
      selection.colorKey,
      selection.size,
    );
    addToCart({
      productId: product.id,
      title: product.title,
      price: promoted?.finalPrice ?? selection.price,
      image: selection.image,
      color: selection.color,
      size: selection.size,
      quantity: 1,
      availableStock: selection.availableStock,
      inventoryChecked: true,
    });

    toast.success(`محصول «${product.title}» با موفقیت به سبد خرید افزوده شد.`);
  };

  if (products.length === 0) return null;

  return (
    <div
      className="relative w-full group/rail"
      dir="rtl"
      role="region"
      aria-roledescription="carousel"
      aria-label={ariaLabel ?? "اسلایدر محصولات"}
    >
      {/* Viewport (Embla) — overflow-hidden clips the translating track. */}
      <div ref={emblaRef} className="overflow-hidden">
        <div className="flex touch-pan-y -ms-3 sm:-ms-4 md:-ms-6 pt-2 pb-6">
          {products.map((p, idx) => {
            const img = getProductMainImage(p.variants);
            const variants = parseProductVariants(p.variants);
            const inStock = isProductAvailable({ stock: p.stock, variants });
            const swatches = variants.flatMap((variant) => {
              if (!isInventoryVariantAvailable(variant)) return [];
              const resolved = resolveProductVariantColor(variant);
              return resolved
                ? [{ id: variant.color, label: variant.colorName, ...resolved }]
                : [];
            });

            return (
              <div
                key={p.id}
                className="min-w-0 shrink-0 grow-0 basis-1/2 ps-3 sm:ps-4 md:basis-1/3 lg:basis-78.5 lg:ps-6"
                role="group"
                aria-roledescription="slide"
                aria-label={`${idx + 1} از ${products.length}`}
              >
                <div className="h-full shadow-sm shadow-stone-300 bg-white touch-press-card border border-[#ECE7E3]/30 sharp-corners flex flex-col space-y-3 relative group/card card-lift">
                  {/* Image Section — fixed aspect ratio so the card scales with
                      the viewport without cropping differently or shifting layout. */}
                  <div className="sharp-corners relative aspect-3/4 overflow-hidden border-b border-[#ECE7E3]/20 bg-[#FAF8F6] sm:aspect-auto sm:h-82.5 md:aspect-3/4 md:h-auto lg:aspect-auto lg:h-90">
                    <FadeImage
                      src={img}
                      alt={p.title}
                      fill
                      sizes="(max-width: 767px) 50vw, (max-width: 1023px) 33vw, 314px"
                      className="w-full h-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover/card:scale-105"
                    />

                    {/* Mobile: whole image taps through to the product page */}
                    <Link
                      href={`/product/${p.slug}`}
                      className="md:hidden absolute inset-0 z-5"
                      aria-label={`مشاهده ${p.title}`}
                    />

                    {/* Mobile: one-hand quick add (hover overlay is desktop-only) */}
                    <QuickAddButton product={p} />
                    {!inStock && <OutOfStockBadge placement="overlay" />}

                    {/* Best Seller Ranking Badge */}
                    {isBestSeller && (
                      <div className="absolute top-2 right-2 sm:top-5 sm:right-4 w-7 h-7 sm:w-9 sm:h-9 bg-rose-400/65 border border-[#D9A8A0] text-white flex items-center justify-center rounded-full text-[10px] sm:text-xs font-serif font-bold shadow-lg">
                        {idx + 1}
                      </div>
                    )}

                    {/* Discount Badge / Promo tag */}
                    {p.promotionPricing ? (
                      <div
                        className="absolute left-2 top-2 z-10 px-2 py-1 text-[8px] font-bold text-white"
                        style={{
                          backgroundColor: p.promotionPricing.badgeColor,
                        }}
                      >
                        {p.promotionPricing.badgeText}
                      </div>
                    ) : p.featured && !isBestSeller ? (
                      <div className="absolute top-2 right-2 bg-[#D9A8A0] px-2 py-1 text-[8px] font-bold text-white">
                        ویژه کلوپ
                      </div>
                    ) : null}

                    {/* Action overlays on hover */}
                    <div className="hidden md:flex absolute inset-0 bg-black/5 opacity-0 group-hover/card:opacity-100 transition-opacity duration-300 flex-col justify-end p-4 gap-2">
                      <Link
                        href={`/product/${p.slug}`}
                        className="w-full bg-white text-[#1A1A1A] hover:bg-[#D9A8A0] hover:text-white text-center text-[10px] font-bold py-3 sharp-corners shadow-md transition-all duration-200 flex items-center justify-center gap-1.5"
                      >
                        <Eye size={12} />
                        مشاهده جزئیات محصول
                      </Link>

                      <button
                        onClick={(e) => handleQuickAdd(p, e)}
                        disabled={!inStock || !cartReady}
                        aria-busy={!cartReady}
                        className="w-full bg-[#1A1A1A] text-white hover:bg-[#D9A8A0] text-center text-[10px] font-bold py-3 sharp-corners shadow-md transition-all duration-200 flex items-center justify-center gap-1.5 cursor-pointer disabled:cursor-not-allowed disabled:bg-white/90 disabled:text-[#6F6F6F]"
                      >
                        <ShoppingBag size={12} />
                        {!inStock
                          ? "ناموجود"
                          : !cartReady
                            ? "آماده‌سازی سبد..."
                            : "افزودن سریع به سبد خرید"}
                      </button>
                    </div>
                  </div>

                  {/* Text Info Section */}
                  <div className="p-2.5 sm:p-3 text-right flex flex-col space-y-1">
                    <span className="text-[9px] sm:text-[10px] text-[#6F6F6F] font-light uppercase tracking-wide">
                      {p.category?.parent
                        ? `${p.category.parent.name} / ${p.category.name}`
                        : p.category?.name || "ست باکیفیت"}
                    </span>
                    <h3 className="font-light text-xs sm:text-sm text-[#1A1A1A] truncate group-hover/card:text-[#D9A8A0] transition-colors leading-relaxed">
                      <Link href={`/product/${p.slug}`}>{p.title}</Link>
                    </h3>
                    {swatches.length > 0 && (
                      <div
                        className="flex items-center gap-1.5"
                        aria-label="رنگ‌های موجود"
                      >
                        {swatches.slice(0, 4).map((swatch) => (
                          <ColorSwatch
                            key={swatch.id}
                            value={swatch.color}
                            hoverValue={swatch.hoverColor}
                            label={swatch.label}
                            className="size-3.5"
                          />
                        ))}
                        {swatches.length > 4 && (
                          <span className="text-[9px] text-gray-400">
                            +{swatches.length - 4}
                          </span>
                        )}
                      </div>
                    )}
                    <div className="flex items-center justify-end gap-1 sm:gap-1.5 text-xs pt-1">
                      <span className="text-[9px] sm:text-[10px] font-medium text-yellow-500 flex items-center gap-0.5">
                        <Star size={10} fill="currentColor" />
                        ۴.۹
                      </span>
                      <span className="text-gray-300">|</span>
                      <span className="flex flex-col items-end whitespace-nowrap">
                        {p.promotionPricing && (
                          <del className="text-[8px] text-gray-400">
                            {formatToman(p.basePrice)}
                          </del>
                        )}
                        <strong className="text-[11px] sm:text-sm">
                          {formatToman(
                            p.promotionPricing?.finalPrice ?? p.basePrice,
                          )}{" "}
                          تومان
                        </strong>
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Navigation Arrows — circular controls.
          Desktop: fade in on rail hover (and on keyboard focus).
          Mobile: always visible, smaller, resting on the rail edges. */}
      {canLoop && (
        <>
          <button
            type="button"
            onClick={scrollNext}
            aria-label="بعدی"
            className="arrow-nav absolute top-[35%] sm:top-[38%] right-1.5 md:-right-5 z-10 flex items-center justify-center w-9 h-9 md:w-11 md:h-11 rounded-full bg-white/90 backdrop-blur-sm border border-[#ECE7E3] text-[#1A1A1A] shadow-[0_6px_18px_-6px_rgba(26,26,26,0.25)] cursor-pointer md:opacity-0 md:group-hover/rail:opacity-100 focus-visible:opacity-100"
          >
            <span className="arrow-ico flex">
              <ChevronRight size={18} strokeWidth={1.75} />
            </span>
          </button>

          <button
            type="button"
            onClick={scrollPrev}
            aria-label="قبلی"
            className="arrow-nav absolute top-[35%] sm:top-[38%] left-1.5 md:-left-5 z-10 flex items-center justify-center w-9 h-9 md:w-11 md:h-11 rounded-full bg-white/90 backdrop-blur-sm border border-[#ECE7E3] text-[#1A1A1A] shadow-[0_6px_18px_-6px_rgba(26,26,26,0.25)] cursor-pointer md:opacity-0 md:group-hover/rail:opacity-100 focus-visible:opacity-100"
          >
            <span className="arrow-ico flex">
              <ChevronLeft size={18} strokeWidth={1.75} />
            </span>
          </button>
        </>
      )}

      {/* Dot indicators — generous tap targets, rose-gold active pill. */}
      {canLoop && snapCount > 1 && (
        <div
          className="flex justify-center gap-0.5 -mt-1"
          role="tablist"
          aria-label="انتخاب اسلاید"
        >
          {Array.from({ length: snapCount }).map((_, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => scrollTo(idx)}
              role="tab"
              aria-selected={selectedIndex === idx}
              aria-label={`اسلاید ${idx + 1}`}
              className="p-2 flex items-center justify-center cursor-pointer"
            >
              <span
                aria-hidden="true"
                className={`h-1.5 rounded-full transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] ${
                  selectedIndex === idx
                    ? "w-5 bg-[#D9A8A0]"
                    : "w-1.5 bg-[#ECE7E3] hover:bg-[#D9A8A0]/50"
                }`}
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
