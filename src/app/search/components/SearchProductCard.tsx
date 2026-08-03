import Image from "next/image";
import Link from "next/link";
import type { SearchResultProduct } from "@/lib/types";
import OutOfStockBadge from "@/components/product/OutOfStockBadge";
import { formatToman, formatCount } from "@/lib/formatPrice";

interface SearchProductCardProps {
  product: SearchResultProduct;
  /** First-row cards load eagerly (LCP); the rest stay lazy. */
  priority?: boolean;
}

/**
 * Compact product card for the full search results grid. Mirrors the shop
 * card's visual language (sharp corners, accent hover, promotion badge,
 * «٪ تخفیف» label) while consuming the lighter `SearchResultProduct`
 * payload from the shared search service — no shape fabrication required.
 */
export default function SearchProductCard({ product, priority = false }: SearchProductCardProps) {
  return (
    <Link
      href={`/product/${product.slug}`}
      className="group flex flex-col border border-[#ECE7E3] bg-white sharp-corners transition-shadow hover:shadow-md"
    >
      <div className="relative aspect-[3/4] overflow-hidden bg-[#F1EDEA] sharp-corners">
        <Image
          src={product.image}
          alt={product.title}
          fill
          priority={priority}
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover:scale-105"
        />
        {!product.isAvailable && <OutOfStockBadge placement="overlay" overlayClassName="inset-x-2 bottom-2" />}
        {product.promotionBadge && (
          <span
            className="absolute right-2 top-2 z-20 px-2 py-1 text-[9px] font-bold text-white sharp-corners"
            style={{ backgroundColor: product.promotionBadgeColor ?? "#B97970" }}
          >
            {product.promotionBadge}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-1.5 p-3 sm:p-4">
        <span className="text-[10px] font-semibold tracking-wider text-[#D9A8A0]">
          {product.categoryName}
        </span>
        <h3 className="line-clamp-2 text-[13px] font-medium leading-snug text-[#1A1A1A] transition-colors group-hover:text-[#B97970] sm:text-sm">
          {product.title}
        </h3>
        <div className="mt-auto flex flex-wrap items-baseline gap-x-2 gap-y-0.5 border-t border-[#F1EDEA] pt-2.5">
          {product.discountPercentage > 0 && (
            <del className="text-[10px] text-gray-400">
              {formatToman(product.originalPrice)}
            </del>
          )}
          <strong className="text-xs text-[#1A1A1A] sm:text-[13px]">
            {formatToman(product.finalPrice)}{" "}
            <span className="text-[9px] font-light">تومان</span>
          </strong>
          {product.discountPercentage > 0 && (
            <span className="text-[8px] font-semibold text-green-700">
              {formatCount(product.discountPercentage)}٪ تخفیف
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
