"use client";

import { AlertCircle } from "lucide-react";
import { useCheckout } from "../CheckoutContext";

/** Top-level error banner bound to the checkout context `error` state. */
export default function CheckoutErrorBanner() {
  const { error } = useCheckout();
  if (!error) return null;

  return (
    <div className="bg-red-50 text-red-700 text-xs p-4 mb-8 sharp-corners border border-red-200 flex items-center gap-2">
      <AlertCircle size={16} />
      <span>{error}</span>
    </div>
  );
}
