"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
  type FormEvent,
} from "react";
import type { ShippingQuote } from "@/lib/types";
import { useSession } from "next-auth/react";
import { useApp } from "@/context/AppContext";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  computeDiscountAmount,
  computeSubtotal,
} from "@/lib/pricing";
import { getCartInventoryState } from "@/lib/inventory";
import {
  CHECKOUT_STORAGE_KEYS,
  clearCheckoutAttempt,
  getOrCreateCheckoutToken,
} from "@/lib/checkoutSession";

export interface Address {
  id: string;
  title: string;
  receiver: string;
  phone: string;
  province: string;
  city: string;
  address: string;
  postalCode: string;
}

export interface NewAddressForm {
  title: string;
  receiver: string;
  phone: string;
  province: string;
  city: string;
  address: string;
  postalCode: string;
}

export interface CheckoutTotals {
  subtotal: number;
  discountAmount: number;
  shippingCost: number;
  totalAmount: number;
  discountCodeId: string | null;
}

interface AppliedDiscountSnapshot {
  id: string;
  code: string;
  type: string;
  value: number;
  minimumPurchaseAmount?: number;
}

interface CheckoutContextValue {
  // ----- Address state -----
  addresses: Address[];
  selectedAddressId: string;
  setSelectedAddressId: (id: string) => void;
  showAddForm: boolean;
  setShowAddForm: (v: boolean) => void;
  newAddr: NewAddressForm;
  setNewAddress: (v: NewAddressForm) => void;
  /** Address currently being edited in-place, or null when adding. */
  editingAddressId: string | null;
  startAddAddress: () => void;
  startEditAddress: (address: Address) => void;
  cancelAddressForm: () => void;
  deleteAddress: (addressId: string) => Promise<void>;

  // ----- Options / totals / status -----
  discreetShipping: boolean;
  setDiscreetShipping: (v: boolean) => void;
  totals: CheckoutTotals | null;
  shippingQuote: ShippingQuote | null;
  shippingLoading: boolean;
  inventoryChecking: boolean;
  hasInventoryIssues: boolean;
  error: string;
  loading: boolean;

  // ----- Handlers -----
  /** Creates or updates depending on `editingAddressId`. */
  handleAddAddressSubmit: (e: FormEvent) => Promise<void>;
  handleCheckoutSubmit: () => Promise<void>;
}

const CheckoutContext = createContext<CheckoutContextValue | null>(null);

export function useCheckout(): CheckoutContextValue {
  const ctx = useContext(CheckoutContext);
  if (!ctx) {
    throw new Error("useCheckout must be used within a <CheckoutProvider>");
  }
  return ctx;
}

const EMPTY_ADDRESS: NewAddressForm = {
  title: "",
  receiver: "",
  phone: "",
  province: "تهران",
  city: "تهران",
  address: "",
  postalCode: "",
};

/**
 * Checkout state manager — PRE-payment only.
 *
 * Totals are DERIVED live from the cart + the persisted applied-discount
 * snapshot (never from a deletable "checkout totals" cache), so a page
 * refresh or back-navigation can never "expire" the checkout while items are
 * still in the cart. They exist purely for display and preliminary guards:
 * the server recomputes every amount authoritatively at order creation.
 *
 * After the order is created the provider's job ends — the payment pages run
 * exclusively on `orderId` + `authority` + the database order record.
 */
export function CheckoutProvider({ children }: { children: ReactNode }) {
  const { status } = useSession();
  const { cart } = useApp();
  const router = useRouter();

  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState("");
  const [discreetShipping, setDiscreetShipping] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [appliedDiscount, setAppliedDiscount] = useState<AppliedDiscountSnapshot | null>(null);
  const [shippingQuote, setShippingQuote] = useState<ShippingQuote | null>(null);
  const [shippingLoading, setShippingLoading] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingAddressId, setEditingAddressId] = useState<string | null>(null);
  const [newAddr, setNewAddress] = useState<NewAddressForm>(EMPTY_ADDRESS);

  // Fetch saved addresses + restore the applied discount snapshot (the same
  // key the cart uses, so cart → checkout stays consistent across refreshes).
  useEffect(() => {
    if (status === "authenticated") {
      (async () => {
        try {
          const res = await fetch("/api/user/profile");
          if (res.ok) {
            const data = await res.json();
            const addrs: Address[] = JSON.parse(data.addresses || "[]");
            setAddresses(addrs);
            if (addrs.length > 0) {
              setSelectedAddressId(addrs[0].id);
            }
          }
        } catch (e) {
          console.error("Failed to fetch user addresses:", e);
        }
      })();
    }

    const storedDiscount = localStorage.getItem(CHECKOUT_STORAGE_KEYS.discount);
    if (storedDiscount) {
      try {
        // Client-only hydration of the persisted discount (not run during SSR).
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setAppliedDiscount(JSON.parse(storedDiscount));
      } catch {
        /* ignore malformed value */
      }
    }
  }, [status]);

  const subtotal = useMemo(() => computeSubtotal(cart), [cart]);
  const inventoryState = useMemo(() => {
    const states = cart.map(getCartInventoryState);
    return {
      inventoryChecking: states.some((state) => state === "checking"),
      hasInventoryIssues: states.some(
        (state) => state === "unavailable" || state === "insufficient",
      ),
    };
  }, [cart]);
  const selectedAddress = addresses.find((address) => address.id === selectedAddressId);

  useEffect(() => {
    if (!selectedAddress?.province || subtotal <= 0) {
      queueMicrotask(() => {
        setShippingQuote(null);
        setShippingLoading(false);
      });
      return;
    }
    const controller = new AbortController();
    queueMicrotask(() => setShippingLoading(true));
    fetch(`/api/shipping/quote?province=${encodeURIComponent(selectedAddress.province)}&subtotal=${subtotal}`, {
      signal: controller.signal,
      cache: "no-store",
    })
      .then(async (response) => {
        const data = (await response.json()) as { quote?: ShippingQuote; error?: string };
        if (!response.ok || !data.quote) throw new Error(data.error || "محاسبه ارسال ناموفق بود.");
        setShippingQuote(data.quote);
      })
      .catch((error) => {
        if (error instanceof DOMException && error.name === "AbortError") return;
        setShippingQuote(null);
        setError(error instanceof Error ? error.message : "محاسبه ارسال ناموفق بود.");
      })
      .finally(() => setShippingLoading(false));
    return () => controller.abort();
  }, [selectedAddress?.province, subtotal]);

  // Totals derived from live cart, promotion-aware prices, coupon and server quote.
  const totals: CheckoutTotals | null = useMemo(() => {
    if (cart.length === 0) return null;
    const discountAmount = computeDiscountAmount(subtotal, appliedDiscount);
    const shippingCost = shippingQuote?.shippingPrice ?? 0;
    const totalAmount = Math.max(0, subtotal - discountAmount + shippingCost);
    return {
      subtotal,
      discountAmount,
      shippingCost,
      totalAmount,
      discountCodeId: appliedDiscount?.id ?? null,
    };
  }, [cart.length, subtotal, appliedDiscount, shippingQuote]);

  const startAddAddress = () => {
    setEditingAddressId(null);
    setNewAddress(EMPTY_ADDRESS);
    setShowAddForm(true);
    setError("");
  };

  /** Loads an existing address into the same form for in-place editing. */
  const startEditAddress = (address: Address) => {
    setEditingAddressId(address.id);
    setNewAddress({
      title: address.title,
      receiver: address.receiver,
      phone: address.phone,
      province: address.province,
      city: address.city,
      address: address.address,
      postalCode: address.postalCode,
    });
    setShowAddForm(true);
    setError("");
  };

  const cancelAddressForm = () => {
    setShowAddForm(false);
    setEditingAddressId(null);
    setNewAddress(EMPTY_ADDRESS);
  };

  const deleteAddress = async (addressId: string) => {
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/user/addresses/delete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ addressId }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        const next: Address[] = data.addresses;
        setAddresses(next);
        // Keep the selection valid: fall back to the first remaining address.
        if (selectedAddressId === addressId) {
          setSelectedAddressId(next[0]?.id ?? "");
        }
        if (editingAddressId === addressId) cancelAddressForm();
        toast.success("آدرس حذف شد.");
      } else {
        setError(data.error || "حذف آدرس ناموفق بود.");
      }
    } catch {
      setError("خطا در برقراری ارتباط با سرور");
    } finally {
      setLoading(false);
    }
  };

  /**
   * Creates a new address, or rewrites the one being edited in place.
   *
   * On edit the address keeps its id, so `selectedAddressId` stays valid and
   * the shipping-quote effect below re-runs automatically whenever the saved
   * province changed — totals stay in sync without any extra plumbing.
   */
  const handleAddAddressSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    const isEditing = editingAddressId !== null;
    const endpoint = isEditing ? "/api/user/addresses/update" : "/api/user/addresses";
    const payload = isEditing ? { ...newAddr, addressId: editingAddressId } : newAddr;

    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (res.ok && data.success) {
        const next: Address[] = data.addresses;
        setAddresses(next);
        if (isEditing) {
          setSelectedAddressId(editingAddressId);
          toast.success("آدرس به‌روزرسانی شد.");
        } else {
          const added = next[next.length - 1];
          if (added) setSelectedAddressId(added.id);
          toast.success("آدرس جدید ثبت شد.");
        }
        cancelAddressForm();
      } else {
        setError(data.error || (isEditing ? "خطا در به‌روزرسانی آدرس" : "خطا در ذخیره‌سازی آدرس جدید"));
      }
    } catch {
      setError("خطا در برقراری ارتباط با سرور");
    } finally {
      setLoading(false);
    }
  };

  const handleCheckoutSubmit = async () => {
    setError("");
    if (!selectedAddressId) {
      setError("لطفاً یک آدرس برای تحویل کالا انتخاب یا ثبت کنید.");
      return;
    }

    if (cart.length === 0) {
      setError("سبد خرید شما خالی است. به فروشگاه بازگردید.");
      return;
    }
    if (inventoryState.inventoryChecking) {
      setError("لطفاً تا پایان بررسی موجودی اقلام صبر کنید.");
      return;
    }
    if (inventoryState.hasInventoryIssues) {
      setError("یک یا چند قلم ناموجود است یا تعداد آن از موجودی فعلی بیشتر است.");
      return;
    }
    if (shippingLoading || !shippingQuote) {
      setError("لطفاً تا محاسبه هزینه ارسال صبر کنید.");
      return;
    }

    setLoading(true);

    try {
      const checkoutToken = getOrCreateCheckoutToken();
      const res = await fetch("/api/order/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          checkoutToken,
          items: cart,
          address: selectedAddress,
          discreetShipping,
          // Only the code id is sent — the server validates the code and
          // recomputes every amount itself (client totals are never trusted).
          discountCodeId: appliedDiscount?.id ?? null,
        }),
      });

      const data = await res.json();

      if (res.ok && data.success) {
        // Order created (status Pending, availability reserved; physical stock
        // is deducted only after verified payment). From this point the
        // DATABASE ORDER is the source of truth. Keep the cart until payment is
        // verified so cancellation/network failure can return the user to an
        // intact cart. The callback clears it only after confirmed success.
        router.push(`/checkout/pay?authority=${data.authority}&orderId=${data.orderId}`);
      } else {
        if (res.status >= 400 && res.status < 500) clearCheckoutAttempt();
        setError(data.error || "ثبت سفارش ناموفق بود. احتمالاً موجودی انبار تغییر کرده است.");
      }
    } catch {
      setError("خطایی در ثبت نهایی سفارش در سیستم رخ داد.");
    } finally {
      setLoading(false);
    }
  };

  const value: CheckoutContextValue = {
    addresses,
    selectedAddressId,
    setSelectedAddressId,
    showAddForm,
    setShowAddForm,
    newAddr,
    setNewAddress,
    editingAddressId,
    startAddAddress,
    startEditAddress,
    cancelAddressForm,
    deleteAddress,
    discreetShipping,
    setDiscreetShipping,
    totals,
    shippingQuote,
    shippingLoading,
    inventoryChecking: inventoryState.inventoryChecking,
    hasInventoryIssues: inventoryState.hasInventoryIssues,
    error,
    loading,
    handleAddAddressSubmit,
    handleCheckoutSubmit,
  };

  return <CheckoutContext.Provider value={value}>{children}</CheckoutContext.Provider>;
}
