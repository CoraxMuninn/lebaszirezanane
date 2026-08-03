"use client";

import { useApp } from "@/context/AppContext";
import { CartProvider } from "./cartContext";
import CartItems from "./components/CartItems";
import OrderSummary from "./components/OrderSummary";
import EmptyCart from "./components/EmptyCart";
import CheckoutSteps from "@/components/mobile/CheckoutSteps";
import CartLoading from "./components/CartLoading";

/**
 * Thin cart orchestrator (mirrors the Admin module's `AdminClient.tsx`):
 * decides empty vs. populated, wraps the summary side in `CartProvider` and
 * composes the extracted presentational sections. All business logic lives in
 * `cartContext.tsx` and the components below.
 */
export default function CartPage() {
  const { cart, cartReady, cartSyncError, retryCartSync } = useApp();

  if (!cartReady) return <CartLoading error={cartSyncError} onRetry={retryCartSync} />;

  if (cart.length === 0) {
    return <EmptyCart />;
  }

  return (
    <CartProvider>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 md:py-8 lg:py-12 text-right" dir="rtl">
        <CheckoutSteps current={0} />

        <h1 className="text-lg sm:text-xl lg:text-2xl font-light text-[#1A1A1A] font-serif mb-4 md:mb-8 lg:mb-10 border-b border-[#ECE7E3] pb-3 lg:pb-4">
          سبد خرید من ({cart.length} محصول)
        </h1>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-10 items-start">
          {/* RIGHT SIDE: Cart Items (Span 8) */}
          <div className="lg:col-span-8 space-y-3 lg:space-y-4">
            <CartItems />
          </div>

          {/* LEFT SIDE: Order Summary (Span 4) */}
          <div className="lg:col-span-4 bg-[#FAF8F6] border border-[#ECE7E3] p-4 lg:p-6 sharp-corners space-y-4 lg:space-y-6">
            <OrderSummary />
          </div>
        </div>
      </div>
    </CartProvider>
  );
}
