"use client";

import Link from "next/link";
import { Star } from "lucide-react";
import FadeImage from "@/components/FadeImage";
import WishlistToggle from "@/components/WishlistToggle";
import QuickAddButton from "@/components/QuickAddButton";
import { getMainImage, parseVariantsSafe } from "@/lib/productCard";
import type { StorefrontProduct } from "@/lib/types";
import { isInventoryVariantAvailable, isProductAvailable } from "@/lib/inventory";
import { resolveProductVariantColor } from "@/lib/productColors";
import ColorSwatch from "@/components/product/ColorSwatch";
import OutOfStockBadge from "@/components/product/OutOfStockBadge";
import { formatToman, formatCount } from "@/lib/formatPrice";

interface ProductCardProps {
  product: StorefrontProduct;
}

export default function ProductCard({ product }: ProductCardProps) {
  const img = getMainImage(product.variants);
  const variants = parseVariantsSafe(product.variants);
  const inStock = isProductAvailable({ stock: product.stock, variants });
  const swatches = variants.flatMap((variant) => {
    if (!isInventoryVariantAvailable(variant)) return [];
    const resolved = resolveProductVariantColor(variant);
    return resolved
      ? [{ id: variant.color, label: variant.colorName, ...resolved }]
      : [];
  });

  return (
    <article className="group flex flex-col space-y-2.5 rounded-sm shadow-sm shadow-zinc-300 touch-press-card card-lift md:space-y-3">
      <div className="sharp-corners relative aspect-3/4 overflow-hidden border border-[#ECE7E3]/30 bg-[#FAF8F6] p-0">
        <div className="absolute top-2.5 left-2.5 md:top-3 md:left-3 z-10">
          <WishlistToggle productId={product.id} />
        </div>
        <FadeImage
          src={img}
          alt={product.title}
          fill
          sizes="(max-width: 767px) 50vw, (max-width: 1023px) 33vw, 300px"
          className="w-full h-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover:scale-105"
        />
        <Link
          href={`/product/${product.slug}`}
          className="absolute inset-0 z-[5] flex items-end p-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#D9A8A0]"
          aria-label={`مشاهده ${product.title}`}
        >
          <span className="hidden w-full translate-y-2 bg-white/95 py-2.5 text-center text-[10px] font-bold text-[#1A1A1A] opacity-0 shadow-2xl backdrop-blur-sm transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100 md:block">
            {inStock ? "مشاهده جزئیات و خرید" : "مشاهده جزئیات محصول"}
          </span>
        </Link>
        {product.promotionPricing ? (
          <div className="pointer-events-none absolute top-2.5 right-2.5 z-10 px-2 py-1 text-[9px] font-bold text-white" style={{ backgroundColor: product.promotionPricing.badgeColor }}>
            {product.promotionPricing.badgeText}
          </div>
        ) : product.featured ? (
          <div className="pointer-events-none absolute top-2.5 right-2.5 md:top-3 md:right-3 bg-[#D9A8A0] text-white text-[9px] font-bold px-2 py-1 md:py-0.5 sharp-corners tracking-wide">ویژه</div>
        ) : null}
        {!inStock && <OutOfStockBadge placement="overlay" />}

        {/* Mobile: one-hand quick add (44px, thumb corner) */}
        <QuickAddButton product={product} />


      </div>

      <div className="text-right flex flex-col space-y-1 p-2">
        <span className="text-[10px] text-[#6F6F6F] font-light">
          {product.category.parent
            ? `${product.category.parent.name} / ${product.category.name}`
            : product.category.name}
        </span>
        <h3 className="truncate text-[13px] font-normal leading-relaxed text-[#1A1A1A] transition-colors hover:text-[#D9A8A0] md:text-sm md:font-light">
          <Link href={`/product/${product.slug}`} className="focus-visible:outline-none focus-visible:underline">
            {product.title}
          </Link>
        </h3>
        {swatches.length > 0 && (
          <div className="flex items-center gap-1.5" aria-label="رنگ‌های موجود">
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
              <span className="text-[9px] text-gray-400">+{swatches.length - 4}</span>
            )}
          </div>
        )}
        <div className="flex items-center justify-between md:justify-end gap-1.5 text-xs pt-0.5 md:pt-0">
          <span className="text-[10px] font-medium text-yellow-500 flex items-center gap-0.5 order-2 md:order-0">
            <Star size={11} fill="currentColor" />
            ۴.۹
          </span>
          <span className="text-gray-300 hidden md:inline">|</span>
          <span className="order-1 flex flex-col items-end md:order-0">
            {product.promotionPricing && <del className="text-[9px] text-gray-400">{formatToman(product.promotionPricing.originalPrice)}</del>}
            <strong className="text-[13px] text-[#1A1A1A]">{formatToman((product.promotionPricing?.finalPrice ?? product.basePrice))} <span className="text-[9px] font-light">تومان</span></strong>
            {product.promotionPricing && <span className="text-[8px] text-green-700">{formatCount(product.promotionPricing.percentageSaved)}٪ تخفیف</span>}
          </span>
        </div>
      </div>
    </article>
  );
}
