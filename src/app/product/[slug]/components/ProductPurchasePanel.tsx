"use client";

import Link from "next/link";
import {
  Check,
  Heart,
  LoaderCircle,
  PackageX,
  Share2,
  ShoppingBag,
  Sparkles,
  Star,
} from "lucide-react";
import type { ProductVariantSize } from "@/lib/types";
import { useProduct } from "../ProductContext";
import ProductTrustBadges from "./ProductTrustBadges";
import FreeShippingProgress from "@/components/product/FreeShippingProgress";
import ColorSwatch from "@/components/product/ColorSwatch";
import { resolveProductVariantColor } from "@/lib/productColors";
import { formatToman, formatCount } from "@/lib/formatPrice";
import { QuantityStepper } from "@/components/ui/quantity-stepper";
import { isInventoryVariantAvailable } from "@/lib/inventory";
import OutOfStockBadge from "@/components/product/OutOfStockBadge";
import { getShortDescription } from "@/lib/htmlToText";

export default function ProductPurchasePanel() {
  const {
    product,
    reviewSummary,
    variants,
    selectedColor,
    selectedSize,
    quantity,
    activeVariant,
    maxStock,
    stockUrgency,
    productAvailable,
    activeVariantAvailable,
    canPurchase,
    cartReadyForPurchase,
    originalPrice,
    currentPrice,
    promotionDiscountAmount,
    promotionPercentageSaved,
    isWishlisted,
    setSelectedSize,
    incrementQuantity,
    decrementQuantity,
    handleSelectColor,
    handleShare,
    handleAddToCart,
    handleToggleWishlist,
  } = useProduct();

  const displayRating =
    reviewSummary.totalReviews > 0 ? reviewSummary.averageRating : 5;
  const roundedRating = Math.round(displayRating);

  /** Purchasable product where the only thing missing is a size choice. */
  const needsSizeSelection =
    productAvailable && cartReadyForPurchase && !canPurchase;

  /**
   * Reuses the context's existing validation feedback (a Persian toast) and
   * brings the size selector into view — no new state, no new logic.
   */
  const handleSizePrompt = () => {
    handleAddToCart();
    document
      .getElementById("product-size-selector")
      ?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  return (
    <div className="flex flex-col space-y-4 lg:col-span-6 lg:space-y-6">
      <div>
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-xl sm:text-2xl lg:text-3xl font-light text-[#1A1A1A] font-serif leading-tight">
            {product.title}
          </h1>
          {!productAvailable && <OutOfStockBadge />}
        </div>

        {/* Ratings & Socials */}
        <div className="flex items-center justify-start gap-3 lg:gap-4 text-[11px] lg:text-xs font-light text-[#6F6F6F] mt-1.5 lg:mt-2">
          <div className="flex items-center gap-1">
            <div className="flex items-center text-yellow-500">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  size={13}
                  fill={i < roundedRating ? "currentColor" : "none"}
                  className={
                    i < roundedRating ? "text-yellow-500" : "text-gray-300"
                  }
                />
              ))}
            </div>
            <span className="font-semibold text-[#1A1A1A] mr-1">
              {formatCount(displayRating, {
                minimumFractionDigits: 1,
                maximumFractionDigits: 1,
              })}
            </span>
            <span>({reviewSummary.totalReviews} نظر مشتری)</span>
          </div>
          <span>|</span>
          <button
            onClick={handleShare}
            className="hover:text-[#D9A8A0] transition-colors flex items-center gap-1 cursor-pointer"
          >
            <Share2 size={13} />
            اشتراک‌گذاری
          </button>
        </div>
      </div>

      <div className="-mt-1 border border-[#ECE7E3] bg-gradient-to-l from-[#FAF8F6] to-white p-3.5 shadow-[0_10px_30px_-28px_rgba(26,26,26,0.6)] sm:p-4 lg:p-5">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <span className="text-[9px] font-medium text-gray-500">
            قیمت برای انتخاب فعلی
          </span>
          <div className="flex items-center gap-1.5">
            {product.promotionPricing && (
              <span
                className="inline-flex px-2.5 py-1 text-[9px] font-bold text-white"
                style={{ backgroundColor: product.promotionPricing.badgeColor }}
              >
                {product.promotionPricing.badgeText}
              </span>
            )}
            {promotionPercentageSaved > 0 && (
              <span className="inline-flex items-center gap-1 bg-emerald-50 px-2.5 py-1 text-[9px] font-bold text-emerald-700">
                <Sparkles size={10} /> {formatCount(promotionPercentageSaved)}٪
                تخفیف
              </span>
            )}
          </div>
        </div>
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1.5">
          {/* `price-fa` keeps the Persian thousands separator on the baseline —
              the serif stack has no glyph for it and floated it above the
              digits. The currency label is a separate baseline-aligned span so
              the gap between amount and «تومان» stays even at every size. */}
          <strong className="price-fa flex items-baseline gap-1.5 text-xl font-bold leading-none text-[#B97970] sm:text-2xl lg:text-3xl">
            <span>{formatToman(currentPrice)}</span>
            <span className="font-sans text-[11px] font-medium tracking-normal text-[#6F6F6F]">
              تومان
            </span>
          </strong>
          {promotionDiscountAmount > 0 && (
            <del className="price-fa text-xs leading-none text-gray-400 decoration-gray-300">
              {formatToman(originalPrice)}
              <span className="ms-1 font-sans tracking-normal">تومان</span>
            </del>
          )}
        </div>
        {promotionDiscountAmount > 0 && (
          <p className="mt-2.5 text-[11px] font-semibold text-emerald-700">
            شما{" "}
            <span className="price-fa">
              {formatToman(promotionDiscountAmount)}
            </span>{" "}
            تومان صرفه‌جویی می‌کنید.
          </p>
        )}
      </div>

      {/* Short description excerpt */}
      <p className="text-xs sm:text-sm text-[#6F6F6F] leading-relaxed font-light text-justify">
        {getShortDescription(product.description)}
      </p>

      {!productAvailable && (
        <div className="flex items-start gap-3 border border-[#E7D5D1] bg-[#FCF8F7] p-4 text-right">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-white text-[#B97970] shadow-sm">
            <PackageX size={17} aria-hidden="true" />
          </span>
          <div>
            <strong className="text-xs text-[#1A1A1A]">
              این محصول در حال حاضر ناموجود است
            </strong>
            <p className="mt-1 text-[10px] leading-5 text-[#6F6F6F]">
              تصاویر و مشخصات محصول همچنان قابل مشاهده‌اند، اما تا شارژ دوباره
              انبار امکان خرید وجود ندارد.
            </p>
          </div>
        </div>
      )}

      {/* COLOR SELECTOR */}
      {variants.length > 0 && (
        <div className="space-y-2.5">
          <h3 className="text-xs font-semibold text-[#1A1A1A]">
            رنگ:{" "}
            <span className="font-light text-[#6F6F6F]">
              {activeVariant?.colorName}
            </span>
          </h3>
          <div className="flex gap-3">
            {variants.map((variant) => {
              const isSelected = selectedColor === variant.color;
              const variantAvailable =
                productAvailable && isInventoryVariantAvailable(variant);
              const resolvedColor = resolveProductVariantColor(variant);
              if (!resolvedColor) return null;
              return (
                <button
                  key={variant.color}
                  disabled={!variantAvailable}
                  onClick={() => handleSelectColor(variant.color)}
                  aria-label={`${variantAvailable ? "انتخاب" : "ناموجود"} رنگ ${variant.colorName}`}
                  aria-pressed={isSelected}
                  className={`group flex size-10 items-center justify-center rounded-full border p-[3px] transition-all md:size-8 ${
                    !variantAvailable
                      ? "cursor-not-allowed border-[#ECE7E3] opacity-35 grayscale"
                      : isSelected
                        ? "scale-105 border-[#1A1A1A] ring-1 ring-[#1A1A1A]"
                        : "border-[#ECE7E3] hover:border-[#D9A8A0]"
                  }`}
                >
                  <ColorSwatch
                    value={resolvedColor.color}
                    hoverValue={resolvedColor.hoverColor}
                    label={variant.colorName}
                    className="size-full"
                  />
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* SIZE SELECTOR WITH SHARP BOXES */}
      {activeVariant?.sizes && (
        <div
          id="product-size-selector"
          className="space-y-2.5 lg:space-y-3 scroll-mt-28"
        >
          <div className="flex justify-between items-center">
            <h3 className="text-xs font-semibold text-[#1A1A1A]">
              سایز:{" "}
              <span className="font-light text-[#6F6F6F]">
                {selectedSize || "انتخاب نشده"}
              </span>
            </h3>
            <Link
              href="/size-guide"
              className="text-[10px] text-[#D9A8A0] underline font-light hover:text-[#c3948b] flex items-center gap-0.5 transition-colors"
            >
              راهنمای انتخاب سایز
            </Link>
          </div>

          <div className="flex flex-wrap gap-2">
            {activeVariant.sizes.map((size: ProductVariantSize) => {
              const isOutOfStock =
                !productAvailable || !activeVariantAvailable || size.stock <= 0;
              const isSelected = selectedSize === size.size;

              return (
                <button
                  key={size.size}
                  type="button"
                  disabled={isOutOfStock}
                  onClick={() => setSelectedSize(size.size)}
                  aria-label={`${isOutOfStock ? "ناموجود" : "انتخاب"} سایز ${size.size}`}
                  aria-pressed={isSelected}
                  title={
                    isOutOfStock ? `سایز ${size.size} ناموجود است` : undefined
                  }
                  className={`sharp-corners flex h-11 w-13 cursor-pointer items-center justify-center border text-xs transition-all md:h-10 md:w-12 ${
                    isSelected
                      ? "border-[#D9A8A0] bg-[#FAF8F6] font-bold text-[#B97970] ring-1 ring-[#D9A8A0]"
                      : isOutOfStock
                        ? "cursor-not-allowed border-dashed border-[#ECE7E3] bg-gray-50/50 text-gray-300 line-through decoration-gray-300"
                        : "border-[#ECE7E3] text-[#1A1A1A] hover:border-[#D9A8A0] hover:text-[#B97970]"
                  }`}
                >
                  <span className="flex items-center gap-1 font-semibold">
                    {isSelected && <Check size={11} aria-hidden="true" />}
                    {size.size}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="pt-1.5">
            <Link
              href="/size-guide"
              className="text-[11px] text-[#6F6F6F] hover:text-[#D9A8A0] transition-colors flex items-center gap-1 font-light"
            >
              <span>برای انتخاب دقیق‌تر سایز، راهنمای اندازه‌گیری را مشاهده کنید.</span>
            </Link>
          </div>
        </div>
      )}

      {productAvailable && selectedSize && (
        <div
          className={`flex items-center gap-2 px-3 py-2.5 text-[10px] font-semibold ${
            stockUrgency === "urgent"
              ? "border border-amber-200 bg-amber-50 text-amber-800"
              : "border border-emerald-100 bg-emerald-50/60 text-emerald-700"
          }`}
          role="status"
          aria-live="polite"
        >
          <span
            className={`size-2 rounded-full ${stockUrgency === "urgent" ? "bg-amber-500 stock-urgency-pulse" : "bg-emerald-500"}`}
          />
          {stockUrgency === "urgent"
            ? `فقط ${formatCount(maxStock)} عدد از این رنگ و سایز باقی مانده`
            : "این رنگ و سایز موجود و آماده ثبت سفارش است"}
        </div>
      )}

      {/* QUANTITY SELECTOR AND ACTION BUTTONS */}
      <div className="flex flex-wrap gap-2 border-t border-[#ECE7E3] pt-4 sm:flex-nowrap sm:gap-4 lg:pt-5">
        {/* Quantity Selector on the left */}
        {selectedSize && maxStock > 0 && (
          <QuantityStepper
            quantity={quantity}
            onIncrement={incrementQuantity}
            onDecrement={decrementQuantity}
            canIncrement={quantity < maxStock}
            size="large"
            className="h-11 lg:h-12"
            incrementTitle="بیش از موجودی انبار قابل افزایش نیست"
            incrementLabel="افزایش تعداد"
            decrementLabel="کاهش تعداد"
            groupLabel="تعداد سفارش"
          />
        )}

        {/* Thick soft rose Add to Cart button */}
        {/* The CTA stays *enabled* when only a size is missing. Disabling it
            meant the click never reached `handleAddToCart`, so its "please pick
            a size" guidance could never fire and the shopper was left with an
            inert grey button and no explanation. It is still hard-disabled for
            states the shopper cannot resolve (out of stock, cart syncing). */}
        <button
          id="product-main-cta"
          type="button"
          onClick={needsSizeSelection ? handleSizePrompt : handleAddToCart}
          disabled={!productAvailable || !cartReadyForPurchase}
          aria-busy={!cartReadyForPurchase && productAvailable}
          className={`sharp-corners flex h-11 min-w-0 flex-grow cursor-pointer items-center justify-center gap-1.5 px-2.5 py-2.5 text-[11px] font-semibold shadow-sm transition-all duration-200 disabled:cursor-not-allowed disabled:border disabled:border-[#E7D5D1] disabled:bg-[#F4ECEA] disabled:text-[#8B6F69] disabled:shadow-none sm:px-8 sm:text-xs lg:h-12 lg:py-3 ${
            needsSizeSelection
              ? "border border-[#D9A8A0] bg-white text-[#B97970] hover:bg-[#FAF8F6]"
              : "bg-rose-400/80 text-white hover:bg-[#c3948b] hover:shadow-md"
          }`}
        >
          {!productAvailable ? (
            <>
              <PackageX size={15} aria-hidden="true" /> ناموجود
            </>
          ) : !cartReadyForPurchase ? (
            <>
              <LoaderCircle
                size={15}
                className="animate-spin"
                aria-hidden="true"
              />{" "}
              آماده‌سازی سبد خرید...
            </>
          ) : needsSizeSelection ? (
            "ابتدا سایز را انتخاب کنید"
          ) : (
            <>
              <ShoppingBag size={15} aria-hidden="true" /> افزودن به سبد خرید
            </>
          )}
        </button>

        {/* Heart Wishlist button next to it */}
        <button
          type="button"
          onClick={handleToggleWishlist}
          aria-label={
            isWishlisted ? "حذف از علاقه‌مندی‌ها" : "افزودن به علاقه‌مندی‌ها"
          }
          title={
            isWishlisted ? "حذف از علاقه‌مندی‌ها" : "افزودن به علاقه‌مندی‌ها"
          }
          aria-pressed={isWishlisted}
          className={`sharp-corners flex size-11 shrink-0 cursor-pointer items-center justify-center border transition-colors lg:size-12 ${
            isWishlisted
              ? "border-[#D9A8A0] bg-[#FAF8F6] text-[#D9A8A0]"
              : "border-[#ECE7E3] text-[#1A1A1A] hover:border-[#D9A8A0] hover:text-[#B97970]"
          }`}
        >
          <Heart
            size={17}
            fill={isWishlisted ? "currentColor" : "none"}
            aria-hidden="true"
          />
        </button>
      </div>

      {/* Live free-shipping progress, kept visually secondary to the CTA above */}
      <FreeShippingProgress />

      {/* Quick trust box underneath add-to-cart button */}
      <ProductTrustBadges />
    </div>
  );
}
