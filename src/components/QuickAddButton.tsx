"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Check, LoaderCircle, ShoppingBag } from "lucide-react";
import { toast } from "sonner";
import { useApp } from "@/context/AppContext";
import { getFirstSelection } from "@/lib/productCard";
import { getPromotionVariantPrice } from "@/lib/promotionPricing";
import type { ProductPromotionPricing } from "@/lib/types";

/** Minimal structural product shape so shop, slider and wishlist cards can all use it. */
export interface QuickAddProduct {
  id: string;
  title: string;
  basePrice: number;
  stock: number;
  variants: string;
  promotionPricing?: ProductPromotionPricing | null;
}

/** Touch-first quick add using the centralized first-available SKU resolver. */
export default function QuickAddButton({
  product,
  className = "",
}: {
  product: QuickAddProduct;
  className?: string;
}) {
  const { addToCart, cartReady } = useApp();
  const [added, setAdded] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const selection = useMemo(
    () => getFirstSelection(product.variants, product.basePrice),
    [product.basePrice, product.variants],
  );
  const available = product.stock > 0 && selection !== null;

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  if (!available) return null;

  const handleAdd = (event: React.MouseEvent) => {
    event.preventDefault();
    event.stopPropagation();
    if (!cartReady || !selection) return;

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
    toast.success(`«${product.title}» به سبد خرید اضافه شد.`);
    setAdded(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setAdded(false), 1400);
  };

  return (
    <button
      type="button"
      onClick={handleAdd}
      disabled={!cartReady}
      aria-busy={!cartReady}
      aria-label={`افزودن سریع ${product.title} به سبد خرید`}
      className={`absolute bottom-2.5 left-2.5 z-10 flex size-11 items-center justify-center rounded-full border shadow-lg transition-all duration-300 touch-press md:hidden ${
        added
          ? "cart-pop border-[#D9A8A0] bg-[#D9A8A0] text-white"
          : "border-[#ECE7E3] bg-white/95 text-[#1A1A1A] backdrop-blur-sm"
      } disabled:cursor-wait disabled:text-gray-300 ${className}`}
    >
      {!cartReady
        ? <LoaderCircle size={17} className="animate-spin" />
        : added
          ? <Check size={18} strokeWidth={2.5} />
          : <ShoppingBag size={17} strokeWidth={1.8} />}
    </button>
  );
}
