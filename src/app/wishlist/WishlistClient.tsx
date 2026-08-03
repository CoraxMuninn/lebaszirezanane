"use client";
import FadeImage from "@/components/FadeImage";
import QuickAddButton from "@/components/QuickAddButton";

import React, { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useApp } from "@/context/AppContext";
import Link from "next/link";
import { toast } from "sonner";
import { Heart, Trash2, ShoppingBag, ChevronRight, Star } from "lucide-react";
import type { WishlistProduct } from "@/lib/types";
import { getProductMainImage, isProductAvailable } from "@/lib/inventory";
import { getFirstSelection } from "@/lib/productCard";
import OutOfStockBadge from "@/components/product/OutOfStockBadge";
import { getPromotionVariantPrice } from "@/lib/promotionPricing";
import { formatToman } from "@/lib/formatPrice";

export default function WishlistClient() {
  const { wishlist, toggleWishlist, addToCart, cartReady } = useApp();
  const { status } = useSession();
  const [products, setProducts] = useState<WishlistProduct[]>([]);
  const [loading, setLoading] = useState(true);

  // Resolve the wishlist IDs into full product records.
  //
  // Signed in  → GET /api/wishlist/products. No IDs are sent: the server reads
  //              the wishlist from the authenticated user's database row, so the
  //              response can only ever contain that user's own items.
  // Guest      → GET /api/products/by-ids. The IDs live only in localStorage, so
  //              they must be sent; the endpoint returns public catalogue data.
  useEffect(() => {
    // Wait for the session to resolve so the first request goes to the correct
    // endpoint (and we never briefly query the public one as a signed-in user).
    if (status === "loading") return;

    const isAuthenticated = status === "authenticated";
    let cancelled = false;

    const fetchWishlistProducts = async () => {
      if (!isAuthenticated && wishlist.length === 0) {
        setProducts([]);
        setLoading(false);
        return;
      }

      setLoading(true);
      try {
        const endpoint = isAuthenticated
          ? "/api/wishlist/products"
          : `/api/products/by-ids?ids=${encodeURIComponent(wishlist.join(","))}`;

        const res = await fetch(endpoint, { cache: "no-store" });
        if (cancelled) return;

        if (res.ok) {
          const data = (await res.json()) as { products?: WishlistProduct[] };
          if (!cancelled) setProducts(data.products || []);
        } else if (res.status === 401) {
          // Session ended between render and fetch — show nothing.
          if (!cancelled) setProducts([]);
        }
      } catch (err) {
        console.error("Failed to fetch wishlist products:", err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchWishlistProducts();

    // Prevent a slow response from a previous auth state overwriting a newer one.
    return () => {
      cancelled = true;
    };
  }, [wishlist, status]);

  const handleQuickAdd = (p: WishlistProduct, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!cartReady) {
      toast.info("سبد خرید در حال همگام‌سازی است؛ چند لحظه صبر کنید.");
      return;
    }
    if (!isProductAvailable(p)) {
      toast.error("این محصول در حال حاضر موجود نیست.");
      return;
    }
    const selection = getFirstSelection(p.variants, p.basePrice);
    if (!selection) {
      toast.error("هیچ رنگ و سایز قابل سفارشی برای این محصول باقی نمانده است.");
      return;
    }

    const promoted = getPromotionVariantPrice(
      p.promotionPricing,
      selection.colorKey,
      selection.size,
    );
    addToCart({
      productId: p.id,
      title: p.title,
      price: promoted?.finalPrice ?? selection.price,
      image: selection.image,
      color: selection.color,
      size: selection.size,
      quantity: 1,
      availableStock: selection.availableStock,
      inventoryChecked: true,
    });

    toast.success(`محصول «${p.title}» با موفقیت به سبد خرید افزوده شد.`);
  };

  const handleRemove = async (productId: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    await toggleWishlist(productId);
  };

  if (loading) {
    return (
      <div className="space-y-5 lg:space-y-6 text-right" dir="rtl">
        <div className="h-4 w-40 bg-gray-100 animate-pulse sharp-corners mb-4 lg:mb-6"></div>
        <div className="h-8 w-60 bg-gray-100 animate-pulse sharp-corners mb-6 lg:mb-10"></div>

        {/* Shimmer loading grids */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-6">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div key={idx} className="space-y-2.5 lg:space-y-3">
              <div className="bg-gray-100 aspect-[3/4] md:h-64 lg:h-80 animate-pulse sharp-corners"></div>
              <div className="h-4 w-1/2 bg-gray-100 animate-pulse sharp-corners"></div>
              <div className="h-4 w-full bg-gray-100 animate-pulse sharp-corners"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="text-right" dir="rtl">
      {/* Breadcrumbs */}
      <div className="flex items-center gap-1.5 text-xs text-[#6F6F6F] mb-4 lg:mb-6 font-light">
        <Link href="/" className="hover:text-[#D9A8A0] transition-colors">
          خانه
        </Link>
        <ChevronRight size={12} className="rotate-180 text-gray-300" />
        <span className="text-[#1A1A1A]">لیست علاقه‌مندی‌های من</span>
      </div>

      <h1 className="text-lg sm:text-xl lg:text-2xl font-light text-[#1A1A1A] font-serif mb-6 lg:mb-10 border-b border-[#ECE7E3] pb-3 lg:pb-4">
        محصولات نشان‌شده من ({wishlist.length} عدد)
      </h1>

      {products.length === 0 ? (
        <div className="max-w-xl mx-auto py-10 lg:py-16 text-center">
          <div className="bg-[#FAF8F6] border border-[#ECE7E3] p-8 lg:p-12 sharp-corners space-y-4 lg:space-y-6 shadow-sm">
            <Heart
              size={48}
              className="mx-auto size-10 text-gray-200 animate-pulse lg:size-12"
            />
            <h2 className="text-lg lg:text-xl font-light text-[#1A1A1A] font-serif">
              لیست علاقه‌مندی‌های شما خالی است
            </h2>
            <p className="text-xs text-[#6F6F6F] leading-relaxed font-light">
              محصولات فریبنده و  مورد علاقه خود را با فشردن دکمه قلب نشاندار
              کنید تا در این صفحه ذخیره شده و به راحتی به آن‌ها دسترسی یابید.
            </p>
            <div className="pt-2">
              <Link
                href="/shop"
                className="inline-block bg-[#1A1A1A] text-white text-xs font-semibold px-8 py-3 min-h-11 lg:py-3.5 sharp-corners hover:bg-[#D9A8A0] transition-all duration-300 shadow-md hover:shadow-lg"
              >
                کاووش کلکسیون محصولات
              </Link>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-6">
          {products.map((p) => {
            const img = getProductMainImage(p.variants);
            const inStock = isProductAvailable(p);

            return (
              <div
                key={p.id}
                className="group shadow-md shadow-stone-200 p-2.5 md:p-3 bg-white sharp-corners flex flex-col space-y-2.5 md:space-y-3 relative touch-press-card card-lift"
              >
                {/* Image Section */}
                <div className="relative bg-[#FAF8F6] aspect-[3/4] md:aspect-auto md:h-64 lg:h-80 overflow-hidden sharp-corners border border-[#ECE7E3]/10">
                  <FadeImage
                    src={img}
                    alt={p.title}
                    fill
                    sizes="(max-width: 640px) 50vw, (max-width: 768px) 33vw, 25vw"
                    className="w-full h-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover:scale-103"
                  />

                  {/* Mobile: tap image to open the product */}
                  <Link
                    href={`/product/${p.slug}`}
                    className="md:hidden absolute inset-0 z-[5]"
                    aria-label={`مشاهده ${p.title}`}
                  />

                  {/* Mobile: one-hand quick add */}
                  {inStock && <QuickAddButton product={p} />}

                  {/* Stock status indicator */}
                  {inStock ? (
                    <span className="absolute top-3 right-3 bg-white/90 px-2 py-1 text-[9px] font-bold text-green-700 shadow-sm backdrop-blur-sm">
                      موجود در انبار
                    </span>
                  ) : (
                    <OutOfStockBadge placement="overlay" />
                  )}

                  {/* Action overlays on hover */}
                  <div className="hidden md:flex absolute inset-0 bg-black/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex-col justify-end p-3 gap-2">
                    <Link
                      href={`/product/${p.slug}`}
                      className="w-full bg-white text-[#1A1A1A] hover:bg-[#D9A8A0] hover:text-white text-center text-[10px] font-bold py-2.5 sharp-corners shadow-md transition-all flex items-center justify-center gap-1.5"
                    >
                      مشاهده جزئیات
                    </Link>

                    {inStock && (
                      <button
                        onClick={(e) => handleQuickAdd(p, e)}
                        disabled={!cartReady}
                        className="w-full bg-[#1A1A1A] text-white hover:bg-[#D9A8A0] text-center text-[10px] font-bold py-2.5 sharp-corners shadow-md transition-all cursor-pointer flex items-center justify-center gap-1.5 disabled:cursor-wait disabled:bg-gray-300"
                      >
                        <ShoppingBag size={12} />
                        خرید سریع
                      </button>
                    )}
                  </div>
                </div>

                {/* Text Info Section */}
                <div className="text-right flex flex-col space-y-1 relative">
                  {/* Delete button positioned absolute next to name */}
                  <button
                    onClick={(e) => handleRemove(p.id, e)}
                    className="absolute -top-1 left-0 w-9 h-9 md:w-auto md:h-auto flex items-center justify-center md:p-1.5 text-gray-300 hover:text-red-500 hover:bg-red-50 transition-colors rounded-full cursor-pointer"
                    aria-label="حذف از لیست علاقه‌مندی‌ها"
                  >
                    <Trash2 size={15} />
                  </button>

                  <span className="text-[10px] text-[#6F6F6F] font-light">
                    {p.category?.parent
                      ? `${p.category.parent.name} / ${p.category.name}`
                      : p.category?.name || "ست توری"}
                  </span>
                  <h3 className="font-light text-xs text-[#1A1A1A] truncate pl-8 pr-1 leading-relaxed">
                    <Link
                      href={`/product/${p.slug}`}
                      className="hover:underline"
                    >
                      {p.title}
                    </Link>
                  </h3>

                  <div className="flex items-center justify-end gap-1.5 text-xs pt-1">
                    <span className="text-[10px] font-medium text-yellow-500 flex items-center gap-0.5">
                      <Star size={11} fill="currentColor" />
                      ۴.۹
                    </span>
                    <span className="text-gray-300">|</span>
                    <span className="flex flex-col items-end">
                      {p.promotionPricing && (
                        <del className="text-[9px] text-gray-400">
                          {formatToman(p.promotionPricing.originalPrice)}
                        </del>
                      )}
                      <strong className="text-xs font-bold text-[#1A1A1A] md:font-semibold">
                        {formatToman(
                          p.promotionPricing?.finalPrice ?? p.basePrice,
                        )}{" "}
                        <span className="text-[10px] font-light text-[#6F6F6F] md:text-xs md:font-semibold md:text-[#1A1A1A]">
                          تومان
                        </span>
                      </strong>
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
