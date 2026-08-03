"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import FadeImage from "@/components/FadeImage";
import { Expand } from "lucide-react";
import { useProduct } from "../ProductContext";
import OutOfStockBadge from "@/components/product/OutOfStockBadge";
import ImageZoomModal from "@/components/product/ImageZoomModal";
import { formatCount } from "@/lib/formatPrice";

export default function ProductGallery() {
  const {
    product,
    productAvailable,
    activeImages,
    activeImageIndex,
    setActiveImageIndex,
    activeVariant,
  } = useProduct();
  const [zoomOpen, setZoomOpen] = useState(false);

  const colorLabel = activeVariant?.colorName ? ` - رنگ ${activeVariant.colorName}` : "";

  return (
    <div className="lg:col-span-6">
      {/* ---------- MOBILE: native swipe carousel + dots (hidden on md+) ---------- */}
      <MobileSwipeGallery
        images={activeImages}
        title={product.title}
        colorName={activeVariant?.colorName}
        index={activeImageIndex}
        onIndexChange={setActiveImageIndex}
        unavailable={!productAvailable}
        onZoom={() => setZoomOpen(true)}
      />

      {/* ---------- DESKTOP: original thumbnail rail + large image (hidden below md) ---------- */}
      <div className="hidden md:flex gap-4">
        {/* Thumbnails on the left (RTL spacing) */}
        <div className="flex flex-col gap-3 shrink-0">
          {activeImages.map((img: string, idx: number) => (
            <button
              key={idx}
              onClick={() => setActiveImageIndex(idx)}
              aria-label={`تصویر ${idx + 1}`}
              aria-current={activeImageIndex === idx}
              className={`w-16 h-20 shrink-0 bg-[#FAF8F6] border sharp-corners overflow-hidden transition-all relative ${
                activeImageIndex === idx ? "border-[#D9A8A0] ring-1 ring-[#D9A8A0]" : "border-[#ECE7E3]"
              }`}
            >
              <Image src={img} alt={`${product.title}${colorLabel} - تصویر ${formatCount(idx + 1)}`} fill sizes="64px" className="w-full h-full object-cover" />
            </button>
          ))}
        </div>

        {/* Main Large Image — the whole surface opens the zoom viewer */}
        <div className="sharp-corners group relative h-[480px] flex-grow overflow-hidden border border-[#ECE7E3]/40 bg-[#FAF8F6] shadow-sm">
          <FadeImage
            key={activeImages[activeImageIndex]}
            src={activeImages[activeImageIndex]}
            alt={`${product.title}${colorLabel} — تصویر ${formatCount(activeImageIndex + 1)}`}
            fill
            priority={activeImageIndex === 0}
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-103"
          />
          {!productAvailable && <OutOfStockBadge placement="overlay" className="px-4 py-2 text-[10px]" />}

          <button
            type="button"
            onClick={() => setZoomOpen(true)}
            aria-label={`بزرگ‌نمایی تصویر ${product.title}`}
            className="absolute inset-0 z-10 cursor-zoom-in focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#D9A8A0]"
          >
            {/* Affordance: reads as a control, not decoration. */}
            <span className="sharp-corners absolute bottom-4 right-4 flex size-10 items-center justify-center border border-[#ECE7E3] bg-white/95 text-[#1A1A1A] shadow-md transition-colors group-hover:border-[#D9A8A0] group-hover:text-[#B97970]">
              <Expand size={15} aria-hidden="true" />
            </span>
          </button>
        </div>
      </div>

      {zoomOpen && (
        <ImageZoomModal
          images={activeImages}
          index={activeImageIndex}
          title={product.title}
          onIndexChange={setActiveImageIndex}
          onClose={() => setZoomOpen(false)}
        />
      )}
    </div>
  );
}

/**
 * Mobile gallery: CSS scroll-snap carousel (native momentum + finger-follow),
 * rAF-throttled index sync, dot indicators and a thumbnail strip.
 */
function MobileSwipeGallery({
  images,
  title,
  colorName,
  index,
  onIndexChange,
  unavailable,
  onZoom,
}: {
  images: string[];
  title: string;
  colorName?: string;
  index: number;
  onIndexChange: (i: number) => void;
  unavailable: boolean;
  onZoom: () => void;
}) {
  const railRef = useRef<HTMLDivElement>(null);
  const ticking = useRef(false);
  const colorLabel = colorName ? ` - رنگ ${colorName}` : "";
  // Distinguish user swipes from programmatic scrolls (thumbnail taps).
  const programmatic = useRef(false);
  const [visualIndex, setVisualIndex] = useState(index);

  // Scroll → index (rAF throttled; RTL-safe: compares viewport rects instead
  // of scrollLeft, which has browser-specific sign conventions in RTL).
  const handleScroll = useCallback(() => {
    if (ticking.current) return;
    ticking.current = true;
    requestAnimationFrame(() => {
      ticking.current = false;
      const rail = railRef.current;
      if (!rail) return;
      const railRect = rail.getBoundingClientRect();
      const center = railRect.left + railRect.width / 2;
      let best = 0;
      let bestDist = Infinity;
      Array.from(rail.children).forEach((child, i) => {
        const r = (child as HTMLElement).getBoundingClientRect();
        const dist = Math.abs(r.left + r.width / 2 - center);
        if (dist < bestDist) {
          bestDist = dist;
          best = i;
        }
      });
      setVisualIndex((prev) => {
        if (prev !== best) {
          if (!programmatic.current) onIndexChange(best);
          return best;
        }
        return prev;
      });
      if (programmatic.current && best === index) programmatic.current = false;
    });
  }, [index, onIndexChange]);

  // Index (e.g. color-variant change or thumbnail tap) → scroll position.
  // scrollIntoView is RTL-proof; block:"nearest" prevents vertical jumps.
  useEffect(() => {
    const rail = railRef.current;
    if (!rail) return;
    if (index === visualIndex) return;
    const child = rail.children[index] as HTMLElement | undefined;
    if (child) {
      programmatic.current = true;
      child.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index, images]);

  return (
    <div className="md:hidden">
      <div className="relative">
        <div
          ref={railRef}
          onScroll={handleScroll}
          dir="rtl"
          className="flex overflow-x-auto snap-x snap-mandatory scrollbar-none overscroll-x-contain"
          aria-label={`گالری تصاویر ${title}`}
        >
          {images.map((img, idx) => (
            <div
              key={img + idx}
              className="snap-center shrink-0 w-full aspect-[4/5] max-h-[430px] bg-[#FAF8F6] border border-[#ECE7E3]/40 sharp-corners relative overflow-hidden"
            >
              <FadeImage
                src={img}
                alt={`${title}${colorLabel} — تصویر ${formatCount(idx + 1)}`}
                fill
                sizes="100vw"
                priority={idx === 0}
                className="w-full h-full object-cover"
              />
            </div>
          ))}
        </div>

        {unavailable && (
          <OutOfStockBadge
            placement="overlay"
            overlayClassName="inset-x-3 bottom-10"
            className="px-4 py-2 text-[10px]"
          />
        )}

        {/* Zoom affordance — 44px touch target, clear of the dot indicators. */}
        <button
          type="button"
          onClick={onZoom}
          aria-label={`بزرگ‌نمایی تصویر ${title}`}
          className="sharp-corners absolute bottom-3 right-3 z-10 flex size-11 items-center justify-center border border-[#ECE7E3] bg-white/95 text-[#1A1A1A] shadow-md active:scale-95"
        >
          <Expand size={16} aria-hidden="true" />
        </button>

        {/* Dot indicators — tappable page controls with a generous hit area */}
        {images.length > 1 && (
          <div
            className="absolute bottom-1 inset-x-0 flex justify-center"
            role="tablist"
            aria-label="انتخاب تصویر"
          >
            {images.map((_, idx) => (
              <button
                key={idx}
                onClick={() => onIndexChange(idx)}
                role="tab"
                aria-selected={visualIndex === idx}
                aria-label={`تصویر ${idx + 1}`}
                className="p-2 flex items-center justify-center"
              >
                <span
                  aria-hidden="true"
                  className={`h-1.5 rounded-full transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] ${
                    visualIndex === idx ? "w-5 bg-[#D9A8A0]" : "w-1.5 bg-white/80 shadow-sm"
                  }`}
                />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Thumbnail strip */}
      {images.length > 1 && (
        <div className="flex gap-2 mt-2.5 overflow-x-auto scrollbar-none -mx-1 px-1">
          {images.map((img, idx) => (
            <button
              key={img + idx}
              onClick={() => onIndexChange(idx)}
              aria-label={`تصویر ${idx + 1}`}
              aria-current={visualIndex === idx}
              className={`w-14 h-[4.25rem] shrink-0 bg-[#FAF8F6] border sharp-corners overflow-hidden transition-all relative ${
                visualIndex === idx ? "border-[#D9A8A0] ring-1 ring-[#D9A8A0]" : "border-[#ECE7E3]"
              }`}
            >
              <Image src={img} alt={`${title} - تصویر ${idx + 1}`} fill sizes="56px" className="w-full h-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
