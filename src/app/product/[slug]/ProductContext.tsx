"use client";

import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from "react";
import { useApp } from "@/context/AppContext";
import type {
  StorefrontProduct,
  ProductVariant,
  ProductVariantSize,
} from "@/lib/types";
import type { PublicReview, ReviewSummary } from "@/lib/reviews/types";
import {
  getVariantImages,
  parseProductVariants,
  type ProductDetailTabId,
} from "./utils";
import { getPromotionVariantPrice } from "@/lib/promotionPricing";
import {
  findFirstAvailableInventorySelection,
  getStorefrontStockUrgency,
  isInventoryVariantAvailable,
  isProductAvailable,
  type StorefrontStockUrgency,
} from "@/lib/inventory";
import { formatCount } from "@/lib/formatPrice";

interface ProductContextValue {
  product: StorefrontProduct;
  reviews: PublicReview[];
  reviewSummary: ReviewSummary;
  relatedProducts: StorefrontProduct[];
  currentUserId: string | null;
  isAuthenticated: boolean;
  variants: ProductVariant[];
  selectedColor: string;
  selectedSize: string;
  quantity: number;
  activeImageIndex: number;
  activeTab: ProductDetailTabId;
  toastMessage: string;
  toastTone: "success" | "error" | "info";
  activeVariant: ProductVariant | undefined;
  activeImages: string[];
  sizeDetails: ProductVariantSize | undefined;
  maxStock: number;
  stockUrgency: StorefrontStockUrgency;
  productAvailable: boolean;
  activeVariantAvailable: boolean;
  canPurchase: boolean;
  cartReadyForPurchase: boolean;
  originalPrice: number;
  currentPrice: number;
  promotionDiscountAmount: number;
  promotionPercentageSaved: number;
  isWishlisted: boolean;
  setSelectedSize: (size: string) => void;
  setActiveImageIndex: (index: number) => void;
  setActiveTab: (tab: ProductDetailTabId) => void;
  setReviewState: (nextReviews: PublicReview[], nextSummary: ReviewSummary) => void;
  incrementQuantity: () => void;
  decrementQuantity: () => void;
  handleSelectColor: (color: string) => void;
  handleShare: () => void;
  handleAddToCart: () => void;
  handleToggleWishlist: () => void;
}

const ProductContext = createContext<ProductContextValue | null>(null);

export function useProduct(): ProductContextValue {
  const ctx = useContext(ProductContext);
  if (!ctx) {
    throw new Error("useProduct must be used within a <ProductProvider>");
  }
  return ctx;
}

export function ProductProvider({
  product,
  reviews: initialReviews,
  reviewSummary: initialReviewSummary,
  relatedProducts,
  currentUserId,
  isAuthenticated,
  children,
}: {
  product: StorefrontProduct;
  reviews: PublicReview[];
  reviewSummary: ReviewSummary;
  relatedProducts: StorefrontProduct[];
  currentUserId: string | null;
  isAuthenticated: boolean;
  children: React.ReactNode;
}) {
  const { addToCart, cartReady, toggleWishlist, isInWishlist } = useApp();
  const variants = useMemo(() => parseProductVariants(product.variants), [product.variants]);
  const initialSelection = useMemo(
    () => findFirstAvailableInventorySelection(variants),
    [variants],
  );

  const [reviews, setReviews] = useState<PublicReview[]>(initialReviews);
  const [reviewSummary, setReviewSummary] = useState<ReviewSummary>(initialReviewSummary);
  const [selectedColor, setSelectedColor] = useState(
    () => initialSelection?.variant.color ?? variants[0]?.color ?? "",
  );
  const [selectedSize, setSelectedSizeState] = useState(
    () => initialSelection?.size.size ?? "",
  );
  const [quantity, setQuantity] = useState(1);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [activeTab, setActiveTab] = useState<ProductDetailTabId>("description");
  const [toastMessage, setToastMessage] = useState("");
  const [toastTone, setToastTone] = useState<"success" | "error" | "info">("info");
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (toastTimer.current) clearTimeout(toastTimer.current);
  }, []);

  const activeVariant = useMemo(
    () => variants.find((variant) => variant.color === selectedColor) || variants[0],
    [selectedColor, variants],
  );
  const activeImages = useMemo(() => getVariantImages(activeVariant), [activeVariant]);
  const productAvailable = isProductAvailable({ stock: product.stock, variants });
  const activeVariantAvailable = productAvailable
    && Boolean(activeVariant && isInventoryVariantAvailable(activeVariant));
  const sizeDetails = activeVariant?.sizes.find((size) => size.size === selectedSize);
  const maxStock = productAvailable ? sizeDetails?.stock ?? 0 : 0;
  const stockUrgency = getStorefrontStockUrgency(maxStock);
  const canPurchase = productAvailable && selectedSize.length > 0 && maxStock > 0;
  const originalPrice = sizeDetails?.priceOverride ?? product.basePrice;
  const promotedPrice = selectedSize
    ? getPromotionVariantPrice(product.promotionPricing, activeVariant?.color ?? "", selectedSize)
    : product.promotionPricing;
  const currentPrice = promotedPrice?.finalPrice ?? originalPrice;
  const promotionDiscountAmount = promotedPrice?.discountAmount ?? 0;
  const promotionPercentageSaved = promotedPrice?.percentageSaved ?? 0;
  const isWishlisted = isInWishlist(product.id);

  const setReviewState = (nextReviews: PublicReview[], nextSummary: ReviewSummary) => {
    setReviews(nextReviews);
    setReviewSummary(nextSummary);
  };

  const showToast = (msg: string, tone: "success" | "error" | "info" = "info") => {
    setToastTone(tone);
    setToastMessage(msg);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => {
      setToastMessage("");
      toastTimer.current = null;
    }, 3000);
  };

  const handleSelectColor = (color: string) => {
    const nextVariant = variants.find((variant) => variant.color === color);
    if (!productAvailable || !nextVariant || !isInventoryVariantAvailable(nextVariant)) return;
    const firstAvailableSize = nextVariant.sizes.find((size) => size.stock > 0);
    setSelectedColor(color);
    setActiveImageIndex(0);
    setSelectedSizeState(firstAvailableSize?.size ?? "");
    setQuantity(1);
  };

  const setSelectedSize = (size: string) => {
    const nextSize = activeVariant?.sizes.find((candidate) => candidate.size === size);
    if (!productAvailable || !nextSize || nextSize.stock <= 0) return;
    setSelectedSizeState(size);
    setQuantity(1);
  };

  const incrementQuantity = () => {
    setQuantity((current) => (current >= maxStock ? current : current + 1));
  };

  const decrementQuantity = () => {
    setQuantity((current) => (current <= 1 ? current : current - 1));
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: product.title,
        url: window.location.href,
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
      showToast("لینک محصول با موفقیت کپی شد.");
    }
  };

  const handleAddToCart = () => {
    if (!cartReady) {
      showToast("لطفاً تا پایان همگام‌سازی امن سبد خرید صبر کنید.", "info");
      return;
    }
    if (!productAvailable) {
      showToast("این محصول در حال حاضر ناموجود است.", "error");
      return;
    }
    if (!selectedSize) {
      showToast("لطفاً ابتدا یک سایز موجود را انتخاب کنید.", "error");
      return;
    }
    if (!sizeDetails || sizeDetails.stock <= 0) {
      showToast("این رنگ و سایز دیگر موجود نیست.", "error");
      return;
    }

    addToCart({
      productId: product.id,
      title: product.title,
      price: currentPrice,
      image: activeImages[0],
      color: activeVariant?.colorName || selectedColor,
      size: selectedSize,
      quantity,
      availableStock: sizeDetails.stock,
      inventoryChecked: true,
    });

    showToast(
      `${formatCount(quantity)} عدد، رنگ ${activeVariant?.colorName || selectedColor}، سایز ${selectedSize} به سبد اضافه شد.`,
      "success",
    );
  };

  const handleToggleWishlist = () => {
    const wasWishlisted = isInWishlist(product.id);
    void toggleWishlist(product.id);
    showToast(
      wasWishlisted
        ? "از لیست علاقه‌مندی‌ها حذف شد."
        : "به لیست علاقه‌مندی‌ها افزوده شد.",
    );
  };

  return (
    <ProductContext.Provider
      value={{
        product,
        reviews,
        reviewSummary,
        relatedProducts,
        currentUserId,
        isAuthenticated,
        variants,
        selectedColor,
        selectedSize,
        quantity,
        activeImageIndex,
        activeTab,
        toastMessage,
        toastTone,
        activeVariant,
        activeImages,
        sizeDetails,
        maxStock,
        stockUrgency,
        productAvailable,
        activeVariantAvailable,
        canPurchase,
        cartReadyForPurchase: cartReady,
        originalPrice,
        currentPrice,
        promotionDiscountAmount,
        promotionPercentageSaved,
        isWishlisted,
        setSelectedSize,
        setActiveImageIndex,
        setActiveTab,
        setReviewState,
        incrementQuantity,
        decrementQuantity,
        handleSelectColor,
        handleShare,
        handleAddToCart,
        handleToggleWishlist,
      }}
    >
      {children}
    </ProductContext.Provider>
  );
}
