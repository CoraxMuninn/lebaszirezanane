"use client";

import { useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { CheckoutProvider } from "./CheckoutContext";
import CheckoutLoading from "./components/CheckoutLoading";
import CheckoutErrorBanner from "./components/CheckoutErrorBanner";
import AddressSection from "./components/AddressSection";
import DiscreetShippingSection from "./components/DiscreetShippingSection";
import OrderSummary from "./components/OrderSummary";
import CheckoutSteps from "@/components/mobile/CheckoutSteps";
import { useApp } from "@/context/AppContext";

/**
 * Thin checkout orchestrator (mirrors the Admin module's `AdminClient.tsx` and
 * the cart module): handles the auth gate, wraps the flow in `CheckoutProvider`
 * and composes the extracted presentational sections. All business logic lives
 * in `CheckoutContext.tsx` and the components below.
 */
export default function CheckoutPage() {
  const { status } = useSession();
  const { cartReady, cartSyncError, retryCartSync } = useApp();
  const router = useRouter();

  // Redirect if not logged in
  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login?callbackUrl=/checkout");
    }
  }, [status, router]);

  if (status !== "authenticated" || !cartReady) {
    return <CheckoutLoading error={cartSyncError} onRetry={retryCartSync} />;
  }

  return (
    <CheckoutProvider>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 md:py-8 lg:py-12 text-right font-light" dir="rtl">
        <CheckoutSteps current={1} />

        <h1 className="text-lg sm:text-xl lg:text-2xl font-light text-[#1A1A1A] font-serif mb-4 md:mb-8 lg:mb-10 border-b border-[#ECE7E3] pb-3 lg:pb-4">
          تکمیل سفارش و تسویه حساب
        </h1>

        <CheckoutErrorBanner />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-10 items-start">
          {/* RIGHT SIDE: Shipping, Address & discreet options (Span 8) */}
          <div className="lg:col-span-8 space-y-5 lg:space-y-8">
            <AddressSection />
            <DiscreetShippingSection />
          </div>

          {/* LEFT SIDE: Order Review and Gateway Connect (Span 4) */}
          <OrderSummary />
        </div>
      </div>
    </CheckoutProvider>
  );
}
