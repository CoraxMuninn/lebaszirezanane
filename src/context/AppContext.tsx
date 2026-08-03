"use client";

import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from "react";
import { useSession } from "next-auth/react";
import { toast } from "sonner";
import type { CartItem } from "@/lib/types";
import { clearCheckoutStorageForLogout } from "@/lib/checkoutSession";

export type { CartItem } from "@/lib/types";

interface AppContextType {
  cart: CartItem[];
  cartReady: boolean;
  cartSyncError: string;
  retryCartSync: () => void;
  wishlist: string[];
  recentlyViewed: string[];
  searchModalOpen: boolean;
  setSearchModalOpen: (open: boolean) => void;
  addToCart: (item: Omit<CartItem, "quantity"> & { quantity?: number }) => void;
  removeFromCart: (productId: string, color: string, size: string) => void;
  updateCartQuantity: (productId: string, color: string, size: string, quantity: number) => void;
  clearCart: () => void;
  toggleWishlist: (productId: string) => Promise<void>;
  isInWishlist: (productId: string) => boolean;
  addToRecentlyViewed: (productId: string) => void;
  /**
   * Wipes the wishlist from every client-side surface (React state +
   * localStorage). Call this immediately before `signOut()` so the previous
   * user's favourites can never be observed after logout. The database copy is
   * intentionally left untouched.
   */
  clearWishlistForLogout: () => void;
  /** Clears all account-bound commerce state without deleting server carts. */
  clearCommerceForLogout: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const CART_KEY = "lebaszir_cart";
const CART_OWNER_KEY = "lebaszir_cart_owner";
const WISHLIST_KEY = "lebaszir_wishlist";
/**
 * Identifies which account the persisted wishlist belongs to. Without this
 * marker the client cannot tell a genuine *guest* wishlist (which should be
 * merged into the account on login) apart from the *leftovers of a previous
 * session* (which must never be merged, or one user's favourites end up in
 * another user's database row).
 */
const WISHLIST_OWNER_KEY = "lebaszir_wishlist_owner";
const GUEST_OWNER = "guest";

function readLocalStorageArray<T>(key: string): T[] {
  if (typeof window === "undefined") return [];

  try {
    const stored = window.localStorage.getItem(key);
    return stored ? (JSON.parse(stored) as T[]) : [];
  } catch (error) {
    console.error("Failed to load state from localStorage:", error);
    return [];
  }
}

function readCartOwner(): string {
  if (typeof window === "undefined") return GUEST_OWNER;
  try {
    return window.localStorage.getItem(CART_OWNER_KEY) || GUEST_OWNER;
  } catch {
    return GUEST_OWNER;
  }
}

function writeCartOwner(owner: string) {
  try {
    window.localStorage.setItem(CART_OWNER_KEY, owner);
  } catch {
    // Storage unavailable; in-memory ownership still protects this session.
  }
}

function purgeStoredCart() {
  try {
    window.localStorage.removeItem(CART_KEY);
    window.localStorage.setItem(CART_OWNER_KEY, GUEST_OWNER);
  } catch {
    // Ignore storage failures; React state is cleared independently.
  }
}

function readWishlistOwner(): string {
  if (typeof window === "undefined") return GUEST_OWNER;
  try {
    return window.localStorage.getItem(WISHLIST_OWNER_KEY) || GUEST_OWNER;
  } catch {
    return GUEST_OWNER;
  }
}

function writeWishlistOwner(owner: string) {
  try {
    window.localStorage.setItem(WISHLIST_OWNER_KEY, owner);
  } catch {
    // Storage unavailable (private mode / quota) — in-memory state still wins.
  }
}

/** Removes the persisted wishlist and resets ownership back to "guest". */
function purgeStoredWishlist() {
  try {
    window.localStorage.removeItem(WISHLIST_KEY);
    window.localStorage.setItem(WISHLIST_OWNER_KEY, GUEST_OWNER);
  } catch {
    // Ignore storage failures; the React state is cleared regardless.
  }
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const { data: session, status } = useSession();
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [recentlyViewed, setRecentlyViewed] = useState<string[]>([]);
  const [searchModalOpen, setSearchModalOpen] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const [cartReadyOwner, setCartReadyOwner] = useState<string | null>(null);
  const [cartSyncError, setCartSyncError] = useState("");
  const [cartSyncRetryKey, setCartSyncRetryKey] = useState(0);
  const cartReadyOwnerRef = useRef<string | null>(null);
  // Track what genuinely carried over from the guest session so the customer
  // gets exactly one subtle confirmation, and only when something merged.
  const mergedCartRef = useRef(false);
  // Guest cart captured at sign-in, held until a merge succeeds. Storage is
  // purged as soon as the account cart loads, so if this effect re-runs (session
  // object identity change, retry, remount) a second read of localStorage would
  // come back empty and silently drop the guest items. Holding them in a ref
  // makes the merge survive re-runs, and it is only cleared once the server has
  // confirmed the merge.
  const pendingGuestCartRef = useRef<CartItem[] | null>(null);
  const mergedWishlistRef = useRef(false);
  const mergeNoticeShownRef = useRef(false);
  const cartPricingKey = JSON.stringify(
    cart
      .map(({ productId, color, size }) => ({ productId, color, size }))
      .sort((left, right) =>
        `${left.productId}:${left.color}:${left.size}`.localeCompare(
          `${right.productId}:${right.color}:${right.size}`,
        ),
      ),
  );

  // 1. Load from localStorage after mount without changing the server-rendered snapshot.
  useEffect(() => {
    queueMicrotask(() => {
      // Account-owned carts are never rendered before session ownership is
      // resolved. Only a genuine guest cart may hydrate immediately.
      setCart(
        readCartOwner() === GUEST_OWNER
          ? readLocalStorageArray<CartItem>(CART_KEY)
          : [],
      );
      setWishlist(readLocalStorageArray<string>(WISHLIST_KEY));
      setRecentlyViewed(readLocalStorageArray<string>("lebaszir_recent"));
      setIsLoaded(true);
    });
  }, []);

  // 2. Keep the wishlist bound to the *currently authenticated* user.
  //
  //  - unauthenticated : drop anything that belonged to a signed-in account, so
  //                      a stale session can never be observed after logout
  //                      (including a hard refresh, where React state is gone
  //                      but localStorage would otherwise survive).
  //  - authenticated   : adopt the server copy as the source of truth. Local
  //                      IDs are only ever merged when they were collected as a
  //                      *guest*; leftovers owned by a different account are
  //                      discarded instead of being pushed into this user's row.
  useEffect(() => {
    if (!isLoaded || status === "loading") return;

    const currentUserId = session?.user?.id ?? null;

    let cancelled = false;

    if (status === "unauthenticated" || !currentUserId) {
      // Only touch storage when it actually holds account-owned data, so a
      // genuine guest wishlist keeps working across visits. Deferring to a
      // microtask keeps the effect body free of a synchronous cascading render.
      if (readWishlistOwner() !== GUEST_OWNER) {
        purgeStoredWishlist();
        queueMicrotask(() => {
          if (!cancelled) setWishlist([]);
        });
      }
      return () => {
        cancelled = true;
      };
    }

    const syncWishlist = async () => {
      const previousOwner = readWishlistOwner();
      const isSameUser = previousOwner === currentUserId;
      const isGuestData = previousOwner === GUEST_OWNER;

      // Never send another account's leftovers to the server.
      const guestWishlistIds = isGuestData
        ? readLocalStorageArray<string>(WISHLIST_KEY)
        : [];

      // Switching accounts: blank the UI *before* awaiting the network so the
      // previous user's items are never briefly visible to the new one.
      if (!isSameUser && !isGuestData) {
        setWishlist([]);
      }

      try {
        const res = await fetch("/api/user/wishlist/sync", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ guestWishlistIds }),
          // Always hit the server; never replay a cached response belonging to
          // a previously authenticated user.
          cache: "no-store",
        });
        if (!res.ok) return;

        const data = await res.json();
        if (cancelled) return;

        if (data.success && Array.isArray(data.wishlistIds)) {
          // The server reports whether a guest favourite genuinely joined the
          // account list, so re-syncing an identical list stays silent.
          if (data.merged === true) mergedWishlistRef.current = true;
          writeWishlistOwner(currentUserId);
          setWishlist(data.wishlistIds);
        }
      } catch (error) {
        console.error("Failed to sync wishlist with database:", error);
      }
    };

    syncWishlist();

    // A rapid account switch must not let an in-flight response from the
    // previous user overwrite the new user's list.
    return () => {
      cancelled = true;
    };
  }, [status, isLoaded, session?.user?.id]);

  // Bind cart state to the current authentication owner. Unlike wishlist
  // onboarding, anonymous cart rows are never merged into an account.
  useEffect(() => {
    if (!isLoaded || status === "loading") return;
    const currentUserId = session?.user?.id ?? null;
    let cancelled = false;

    const setReadyOwner = (owner: string | null) => {
      cartReadyOwnerRef.current = owner;
      setCartReadyOwner(owner);
    };

    if (status === "unauthenticated" || !currentUserId) {
      mergeNoticeShownRef.current = false;
      mergedCartRef.current = false;
      mergedWishlistRef.current = false;
      pendingGuestCartRef.current = null;
      const mustClear = readCartOwner() !== GUEST_OWNER;
      if (mustClear) purgeStoredCart();
      queueMicrotask(() => {
        if (cancelled) return;
        if (mustClear) setCart([]);
        setCartSyncError("");
        setReadyOwner(GUEST_OWNER);
      });
      return () => {
        cancelled = true;
      };
    }

    // A cart collected while signed out belongs to this person and must
    // survive authentication. Leftovers owned by a *different* account are
    // never merged — they are discarded, exactly like the wishlist rule.
    const previousOwner = readCartOwner();
    const isGuestData = previousOwner === GUEST_OWNER;
    if (isGuestData && pendingGuestCartRef.current === null) {
      const stored = readLocalStorageArray<CartItem>(CART_KEY);
      if (stored.length > 0) pendingGuestCartRef.current = stored;
    }
    const guestItems = pendingGuestCartRef.current ?? [];

    // Blank the previous/guest cart before loading this account.
    const mustClear = previousOwner !== currentUserId;
    cartReadyOwnerRef.current = null;
    if (mustClear) purgeStoredCart();
    queueMicrotask(() => {
      if (cancelled) return;
      setCartReadyOwner(null);
      setCartSyncError("");
      if (mustClear) setCart([]);
    });

    const loadAccountCart = async () => {
      try {
        // With guest items we go through the merge endpoint, which combines
        // them into the account cart server-side and returns the authoritative
        // result. Without them we just read the account cart. Either way the
        // database is the source of truth from here on.
        const response = guestItems.length > 0
          ? await fetch("/api/user/cart/merge", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ guestItems }),
              cache: "no-store",
            })
          : await fetch("/api/user/cart", { cache: "no-store" });

        if (!response.ok) throw new Error("دریافت سبد خرید حساب کاربری ناموفق بود.");
        const data = (await response.json()) as { items?: CartItem[]; merged?: boolean };
        if (cancelled || !Array.isArray(data.items)) return;

        // Guest storage is only cleared *after* a confirmed successful merge,
        // so a failure can never lose the customer's items.
        window.localStorage.setItem(CART_KEY, JSON.stringify(data.items));
        writeCartOwner(currentUserId);
        setCart(data.items);
        setReadyOwner(currentUserId);
        // Only drop the captured guest cart once the server confirmed the
        // merge, so a failed request can always be retried without data loss.
        pendingGuestCartRef.current = null;
        if (data.merged) mergedCartRef.current = true;
      } catch (error) {
        if (cancelled) return;
        console.error("Failed to restore the authenticated cart:", error);
        setCartSyncError(
          error instanceof Error ? error.message : "دریافت سبد خرید حساب کاربری ناموفق بود.",
        );
      }
    };
    void loadAccountCart();

    return () => {
      cancelled = true;
    };
  }, [cartSyncRetryKey, isLoaded, session?.user?.id, status]);

  // One subtle, non-blocking confirmation once the guest cart/wishlist have
  // finished merging into the account. Fires at most once per sign-in and only
  // when something was actually carried over, so it never interrupts the flow.
  useEffect(() => {
    if (mergeNoticeShownRef.current) return;
    if (status !== "authenticated" || !cartReadyOwner) return;
    if (!mergedCartRef.current && !mergedWishlistRef.current) return;

    mergeNoticeShownRef.current = true;
    const bothMerged = mergedCartRef.current && mergedWishlistRef.current;
    const message = bothMerged
      ? "سبد خرید و علاقه‌مندی‌های شما با حساب کاربری هماهنگ شد"
      : mergedCartRef.current
        ? "سبد خرید شما با حساب کاربری هماهنگ شد"
        : "علاقه‌مندی‌های شما با حساب کاربری هماهنگ شد";

    toast.success(message);
    mergedCartRef.current = false;
    mergedWishlistRef.current = false;
  }, [status, cartReadyOwner, wishlist]);

  // Refresh persisted cart prices from the same server promotion resolver used
  // by product pages and order creation. The key excludes price, preventing a loop.
  useEffect(() => {
    if (!isLoaded || !cartReadyOwner || cartPricingKey === "[]") return;
    const controller = new AbortController();
    fetch("/api/cart/pricing", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        items: JSON.parse(cartPricingKey) as Array<{
          productId: string;
          color: string;
          size: string;
        }>,
      }),
      cache: "no-store",
      signal: controller.signal,
    })
      .then(async (response) => response.ok ? response.json() : null)
      .then((data) => {
        if (!Array.isArray(data?.prices)) return;
        interface CartPricingResult {
          productId: string;
          color: string;
          size: string;
          price: number | null;
          availableStock: number;
        }
        const map = new Map<string, CartPricingResult>(
          (data.prices as CartPricingResult[]).map((item) => [
            `${item.productId}:${item.color}:${item.size}`,
            item,
          ]),
        );
        setCart((current) => {
          let changed = false;
          const next = current.map((item) => {
            const result = map.get(`${item.productId}:${item.color}:${item.size}`);
            if (!result) return item;
            const price = result.price ?? item.price;
            if (
              price === item.price
              && result.availableStock === item.availableStock
              && item.inventoryChecked === true
            ) {
              return item;
            }
            changed = true;
            return {
              ...item,
              price,
              availableStock: result.availableStock,
              inventoryChecked: true,
            };
          });
          return changed ? next : current;
        });
      })
      .catch((error) => {
        if (!(error instanceof DOMException && error.name === "AbortError")) {
          console.error("Failed to refresh cart pricing:", error);
        }
      });
    return () => controller.abort();
  }, [cartPricingKey, cartReadyOwner, isLoaded]);

  // Persist only after ownership has been resolved. Authenticated carts are
  // debounced into their own database row; guest carts remain browser-local.
  useEffect(() => {
    if (!isLoaded || !cartReadyOwner) return;
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
    writeCartOwner(cartReadyOwner);
    if (cartReadyOwner === GUEST_OWNER) return;

    const controller = new AbortController();
    const timeout = window.setTimeout(() => {
      fetch("/api/user/cart", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: cart }),
        cache: "no-store",
        signal: controller.signal,
      }).catch((error) => {
        if (!(error instanceof DOMException && error.name === "AbortError")) {
          console.error("Failed to persist the authenticated cart:", error);
        }
      });
    }, 400);

    return () => {
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, [cart, cartReadyOwner, isLoaded]);

  useEffect(() => {
    if (!isLoaded) return;
    localStorage.setItem(WISHLIST_KEY, JSON.stringify(wishlist));
  }, [wishlist, isLoaded]);

  useEffect(() => {
    if (!isLoaded) return;
    localStorage.setItem("lebaszir_recent", JSON.stringify(recentlyViewed));
  }, [recentlyViewed, isLoaded]);

  const addToCart = (newItem: Omit<CartItem, "quantity"> & { quantity?: number }) => {
    if (newItem.inventoryChecked && (newItem.availableStock ?? 0) <= 0) return;

    setCart((prev) => {
      const existingIndex = prev.findIndex(
        (item) =>
          item.productId === newItem.productId &&
          item.color === newItem.color &&
          item.size === newItem.size
      );

      const qty = newItem.quantity ?? 1;

      if (existingIndex > -1) {
        const current = prev[existingIndex];
        const availableStock = newItem.availableStock ?? current.availableStock;
        const nextQuantity = availableStock === undefined
          ? current.quantity + qty
          : Math.min(current.quantity + qty, availableStock);
        if (nextQuantity === current.quantity) return prev;
        return prev.map((item, index) =>
          index === existingIndex
            ? {
                ...item,
                quantity: nextQuantity,
                availableStock,
                inventoryChecked: newItem.inventoryChecked ?? item.inventoryChecked,
              }
            : item,
        );
      }

      const quantity = newItem.availableStock === undefined
        ? qty
        : Math.min(qty, newItem.availableStock);
      return [...prev, { ...newItem, quantity }];
    });
  };

  const removeFromCart = (productId: string, color: string, size: string) => {
    setCart((prev) =>
      prev.filter(
        (item) =>
          !(item.productId === productId && item.color === color && item.size === size)
      )
    );
  };

  const updateCartQuantity = (productId: string, color: string, size: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId, color, size);
      return;
    }
    setCart((prev) =>
      prev.map((item) => {
        if (item.productId !== productId || item.color !== color || item.size !== size) {
          return item;
        }
        if (quantity > item.quantity) {
          if (!item.inventoryChecked || quantity > (item.availableStock ?? 0)) return item;
        }
        return { ...item, quantity };
      }),
    );
  };

  const clearCart = useCallback(() => setCart([]), []);

  // 4. Toggle Wishlist with Optimistic updates and server-sync if logged in!
  const toggleWishlist = async (productId: string) => {
    const isAdded = wishlist.includes(productId);

    // Optimistically update local client state
    setWishlist((prev) =>
      isAdded ? prev.filter((id) => id !== productId) : [...prev, productId]
    );

    // If logged in, execute network call to update server DB row
    if (status === "authenticated" && session?.user) {
      try {
        const res = await fetch("/api/user/wishlist/toggle", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ productId }),
        });

        if (!res.ok) {
          throw new Error("API error");
        }
        
        const data = await res.json();
        if (data.success && data.wishlistIds) {
          setWishlist(data.wishlistIds); // sync with database results
        }
      } catch (error) {
        console.error("Failed to sync toggleWishlist with server, rolling back:", error);
        toast.error("خطا در همگام‌سازی علاقه مندی با سرور. اطلاعات به حالت قبل بازگشت داده شد.");
        // Rollback optimistic update
        setWishlist((prev) =>
          isAdded ? [...prev, productId] : prev.filter((id) => id !== productId)
        );
      }
    }
  };

  const isInWishlist = (productId: string) => wishlist.includes(productId);

  /**
   * Clears the wishlist from every client-side surface. Invoked synchronously
   * on logout (before `signOut()` resolves and redirects) so the badge, the
   * wishlist page and persisted storage all drop to empty immediately, with no
   * frame where the signed-out user still sees their favourites.
   *
   * The server copy is deliberately preserved so the list can be restored on
   * the next successful login.
   */
  const clearWishlistForLogout = useCallback(() => {
    setWishlist([]);
    purgeStoredWishlist();
  }, []);

  const clearCommerceForLogout = useCallback(() => {
    // Disable authenticated persistence before clearing state, preserving the
    // server cart for this same user while removing every browser-visible copy.
    cartReadyOwnerRef.current = null;
    setCartReadyOwner(null);
    setCartSyncError("");
    setCart([]);
    purgeStoredCart();
    clearCheckoutStorageForLogout();
    setWishlist([]);
    purgeStoredWishlist();
  }, []);

  const addToRecentlyViewed = (productId: string) => {
    setRecentlyViewed((prev) => {
      const filtered = prev.filter((id) => id !== productId);
      return [productId, ...filtered].slice(0, 10); // Keep last 10
    });
  };

  const cartReady = isLoaded && status !== "loading" && cartReadyOwner !== null;
  const retryCartSync = useCallback(() => {
    setCartSyncRetryKey((current) => current + 1);
  }, []);

  return (
    <AppContext.Provider
      value={{
        cart,
        cartReady,
        cartSyncError,
        retryCartSync,
        wishlist,
        recentlyViewed,
        searchModalOpen,
        setSearchModalOpen,
        addToCart,
        removeFromCart,
        updateCartQuantity,
        clearCart,
        toggleWishlist,
        isInWishlist,
        addToRecentlyViewed,
        clearWishlistForLogout,
        clearCommerceForLogout,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error("useApp must be used within an AppProvider");
  }
  return context;
}
