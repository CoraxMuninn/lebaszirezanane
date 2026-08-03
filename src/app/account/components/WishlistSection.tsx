"use client";

import Image from "next/image";
import Link from "next/link";
import { Heart } from "lucide-react";
import { useAccount } from "../AccountContext";
import AccountCard from "./shared/AccountCard";
import AccountEmptyState from "./shared/AccountEmptyState";
import { getProductMainImage, isProductAvailable } from "@/lib/inventory";
import OutOfStockBadge from "@/components/product/OutOfStockBadge";
import WishlistToggle from "@/components/WishlistToggle";
import { formatToman, formatCount } from "@/lib/formatPrice";

/** Wishlist tab: grid of saved products. */
export default function WishlistSection() {
  const { wishlistProducts } = useAccount();

  return (
    <div className="space-y-3 min-[1025px]:space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#ECE7E3] pb-2.5 min-[1025px]:pb-3">
        <h2 className="text-sm font-bold text-[#1A1A1A]">لیست علاقه‌مندی‌های من</h2>
        {wishlistProducts.length > 0 && (
          <span className="text-[11px] text-gray-400">
            {formatCount(wishlistProducts.length)} محصول ذخیره شده
          </span>
        )}
      </div>

      {wishlistProducts.length === 0 ? (
        <AccountEmptyState
          icon={<Heart size={36} className="mx-auto mb-3 text-gray-300" aria-hidden="true" />}
          message="هیچ محصولی در لیست علاقه‌مندی‌های شما قرار ندارد."
          description="با زدن آیکن قلب روی هر محصول، آن را برای خرید بعدی ذخیره کنید."
          action={
            <Link
              href="/shop"
              className="sharp-corners inline-flex min-h-11 items-center bg-[#1A1A1A] px-6 text-xs font-semibold text-white transition-colors hover:bg-[#D9A8A0]"
            >
              مشاهده فروشگاه
            </Link>
          }
        />
      ) : (
        <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 min-[1025px]:gap-6">
          {wishlistProducts.map((p) => {
            const firstImage = getProductMainImage(p.variants);
            const inStock = isProductAvailable(p);

            return (
              <li key={p.id}>
                <AccountCard className="group relative flex h-full flex-col space-y-2 border border-[#ECE7E3]/60 bg-white p-2.5 transition-colors hover:border-[#D9A8A0]/60 min-[1025px]:space-y-3 min-[1025px]:p-3">
                  <div className="relative h-44 overflow-hidden border border-[#ECE7E3]/30 bg-[#FAF8F6] sm:h-52 lg:h-60">
                    <Link href={`/product/${p.slug}`} tabIndex={-1} aria-hidden="true">
                      <Image
                        src={firstImage}
                        alt={p.title}
                        fill
                        sizes="(max-width: 768px) 50vw, 33vw"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </Link>
                    {!inStock && <OutOfStockBadge placement="overlay" />}
                    {/* Reuses the shared toggle so removing from the account view
                        goes through exactly the same wishlist logic as the store. */}
                    <div className="absolute left-2 top-2 z-10">
                      <WishlistToggle productId={p.id} />
                    </div>
                  </div>
                  <div className="flex flex-1 flex-col space-y-1 text-right">
                    <span className="text-[10px] font-light text-[#6F6F6F]">
                      {p.category.parent
                        ? `${p.category.parent.name} / ${p.category.name}`
                        : p.category.name}
                    </span>
                    <h3 className="truncate text-xs font-light text-[#1A1A1A]">
                      <Link
                        href={`/product/${p.slug}`}
                        className="transition-colors hover:text-[#D9A8A0] hover:underline"
                      >
                        {p.title}
                      </Link>
                    </h3>
                    <div className="mt-auto flex flex-col items-end pt-1">
                      {p.promotionPricing && (
                        <del className="text-[9px] text-gray-400">
                          {formatToman(p.promotionPricing.originalPrice)}
                        </del>
                      )}
                      <strong className="text-xs font-semibold text-[#1A1A1A]">
                        {formatToman((p.promotionPricing?.finalPrice ?? p.basePrice))} تومان
                      </strong>
                    </div>
                  </div>
                </AccountCard>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
