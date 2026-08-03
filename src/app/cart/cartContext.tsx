"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useApp } from "@/context/AppContext";
import { useRouter } from "next/navigation";
import {
  computeDiscountAmount,
  computeSubtotal,
} from "@/lib/pricing";
import { getCartInventoryState } from "@/lib/inventory";

/** Shape of an applied discount code, mirroring the original page state. */
export interface AppliedDiscount {
  id: string;
  code: string;
  type: string;
  value: number;
  minimumPurchaseAmount?: number;
}

interface CartContextValue {
  // ----- Discount form state -----
  promoCode: string;
  setPromoCode: (value: string) => void;
  appliedDiscount: AppliedDiscount | null;
  discountError: string;
  discountSuccess: string;
  checkingDiscount: boolean;
  handleApplyPromo: () => Promise<void>;
  handleRemovePromo: () => void;

  // ----- Derived pricing -----
  subtotal: number;
  discountAmount: number;
  totalAmount: number;
  totalQuantity: number;
  inventoryChecking: boolean;
  hasInventoryIssues: boolean;

  // ----- Checkout -----
  handleProceedCheckout: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within a <CartProvider>");
  }
  return ctx;
}

/**
 * Holds all cart-side state and the promo / pricing / checkout logic that used
 * to live directly inside `cart/page.tsx`. Components consume it via `useCart`,
 * mirroring how the admin module delegates to `AdminContext`.
 */
export function CartProvider({ children }: { children: ReactNode }) {
  const { cart } = useApp();
  const router = useRouter();

  const [promoCode, setPromoCode] = useState("");
  const [appliedDiscount, setAppliedDiscount] = useState<AppliedDiscount | null>(null);
  const [discountError, setDiscountError] = useState("");
  const [discountSuccess, setDiscountSuccess] = useState("");
  const [checkingDiscount, setCheckingDiscount] = useState(false);

  // Load applied discount from localStorage if exists
  useEffect(() => {
    const stored = localStorage.getItem("lebaszir_applied_discount");
    if (stored) {
      try {
        // Client-only hydration of persisted discount (must not run during SSR).
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setAppliedDiscount(JSON.parse(stored));
      } catch {
        /* ignore malformed value */
      }
    }
  }, []);

  const handleApplyPromo = async () => {
    if (!promoCode.trim()) return;
    setCheckingDiscount(true);
    setDiscountError("");
    setDiscountSuccess("");

    try {
      const subtotal = computeSubtotal(cart);
      const res = await fetch(
        `/api/discount?code=${encodeURIComponent(promoCode)}&subtotal=${subtotal}`,
      );
      const data = await res.json();

      if (data.valid) {
        setAppliedDiscount(data);
        localStorage.setItem("lebaszir_applied_discount", JSON.stringify(data));
        setDiscountSuccess(`کد تخفیف ${data.code} با موفقیت اعمال شد.`);
      } else {
        setDiscountError(data.error || "کد تخفیف نامعتبر است");
      }
    } catch {
      setDiscountError("خطایی در اتصال رخ داد.");
    } finally {
      setCheckingDiscount(false);
    }
  };

  const handleRemovePromo = () => {
    setAppliedDiscount(null);
    localStorage.removeItem("lebaszir_applied_discount");
    setDiscountSuccess("");
    setPromoCode("");
  };

  // Pricing calculations — shared rules from `lib/pricing` (the same module
  // the checkout provider and server order APIs use), memoized for stability.
  const pricing = useMemo(() => {
    const subtotal = computeSubtotal(cart);
    const totalQuantity = cart.reduce((acc, item) => acc + item.quantity, 0);
    const discountAmount = computeDiscountAmount(subtotal, appliedDiscount);
    const totalAmount = Math.max(0, subtotal - discountAmount);
    return {
      subtotal,
      totalQuantity,
      discountAmount,
      totalAmount,
    };
  }, [cart, appliedDiscount]);

  const inventoryState = useMemo(() => {
    const states = cart.map(getCartInventoryState);
    return {
      inventoryChecking: states.some((state) => state === "checking"),
      hasInventoryIssues: states.some(
        (state) => state === "unavailable" || state === "insufficient",
      ),
    };
  }, [cart]);

  // Navigate only after every persisted line has been refreshed by the server.
  // Order creation performs the final transactional reservation check again.
  const handleProceedCheckout = () => {
    if (inventoryState.inventoryChecking || inventoryState.hasInventoryIssues) return;
    router.push("/checkout");
  };

  const value: CartContextValue = {
    promoCode,
    setPromoCode,
    appliedDiscount,
    discountError,
    discountSuccess,
    checkingDiscount,
    handleApplyPromo,
    handleRemovePromo,
    subtotal: pricing.subtotal,
    discountAmount: pricing.discountAmount,
    totalAmount: pricing.totalAmount,
    totalQuantity: pricing.totalQuantity,
    inventoryChecking: inventoryState.inventoryChecking,
    hasInventoryIssues: inventoryState.hasInventoryIssues,
    handleProceedCheckout,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
