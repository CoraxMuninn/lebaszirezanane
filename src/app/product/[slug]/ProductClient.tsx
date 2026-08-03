"use client";

import { ProductProvider } from "./ProductContext";
import ProductToast from "./components/ProductToast";
import MobileBuyBar from "./components/MobileBuyBar";
import ProductGallery from "./components/ProductGallery";
import ProductPurchasePanel from "./components/ProductPurchasePanel";
import ProductDetailTabs from "./components/ProductDetailTabs";
import ProductSideFacts from "./components/ProductSideFacts";
import RelatedProducts from "./components/RelatedProducts";
import type { StorefrontProduct } from "@/lib/types";
import type { PublicReview, ReviewSummary } from "@/lib/reviews/types";

interface ProductClientProps {
  product: StorefrontProduct;
  reviews: PublicReview[];
  reviewSummary: ReviewSummary;
  relatedProducts: StorefrontProduct[];
  currentUserId: string | null;
  isAuthenticated: boolean;
}

export default function ProductClient({
  product,
  reviews,
  reviewSummary,
  relatedProducts,
  currentUserId,
  isAuthenticated,
}: ProductClientProps) {
  return (
    <ProductProvider
      product={product}
      reviews={reviews}
      reviewSummary={reviewSummary}
      relatedProducts={relatedProducts}
      currentUserId={currentUserId}
      isAuthenticated={isAuthenticated}
    >
      <ProductClientInner />
    </ProductProvider>
  );
}

/** Main orchestrator: composes product gallery, purchase panel, details and related products. */
function ProductClientInner() {
  return (
    <div className="text-right flex flex-col space-y-8 md:space-y-10 lg:space-y-16" dir="rtl">
      <ProductToast />

      {/* Main product box */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 md:gap-8 lg:gap-12 items-start">
        {/* Left Side: Image Gallery (Span 6) -> Exactly as shown in photo 3 */}
        <ProductGallery />

        {/* Right Side: Product Details & Purchase Forms (Span 6) */}
        <ProductPurchasePanel />
      </div>

      {/* TABS SECTION AND RIGHT SPECS PANEL (Exactly matching photo 3) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 md:gap-8 lg:gap-10 items-start pt-5 md:pt-6 lg:pt-8 border-t border-[#ECE7E3]/60">
        {/* Left column: Tabs details (Span 8) */}
        <ProductDetailTabs />

        {/* Right column: Specs side table card (Span 4) -> Exactly as shown in photo 3 */}
        <ProductSideFacts />
      </div>

      {/* RELATED PRODUCTS */}
      <RelatedProducts />

      {/* Mobile sticky buy bar (appears when the main CTA scrolls away) */}
      <MobileBuyBar />
    </div>
  );
}
