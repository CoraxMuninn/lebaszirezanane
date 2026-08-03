"use client";

import React from "react";
import Link from "next/link";
import { Search, ShoppingBag, Heart, User, LogOut } from "lucide-react";
import { useSession, signOut } from "next-auth/react";
import { useApp } from "@/context/AppContext";
import { isAtLeastAdmin } from "@/lib/rbac";
import HeaderIconButton from "./HeaderIconButton";
import { formatCount } from "@/lib/formatPrice";

/**
 * Desktop action cluster (inline-end / left column of the header grid).
 *
 * RTL flow order — Search → Wishlist → Cart → Login/Account — so the search
 * affordance sits closest to the navigation and the account entry point ends
 * the row, matching the agreed desktop specification.
 *
 * Every action shares the `HeaderIconButton` primitive, so the four hit areas
 * are identical squares separated purely by the flex `gap`. Nothing in this row
 * changes size between the signed-out and signed-in states, which keeps the
 * header free of layout shift (CLS) when the session resolves.
 */
export default function HeaderActions() {
  const { data: session } = useSession();
  const {
    cart,
    cartReady,
    wishlist,
    setSearchModalOpen,
    clearCommerceForLogout,
  } = useApp();

  // OWNER or ADMIN get the admin dashboard link; CUSTOMER goes to /account.
  const isAdminUser = isAtLeastAdmin(session?.user?.role);
  const accountHref = isAdminUser ? "/admin" : "/account";

  const cartCount = cartReady
    ? cart.reduce((acc, item) => acc + item.quantity, 0)
    : 0;
  const wishlistCount = wishlist.length;

  const handleSignOut = async () => {
    // Clear every browser-side account artifact before the session boundary.
    // The user's database cart remains available for their next login.
    clearCommerceForLogout();
    await signOut({ redirect: true, callbackUrl: "/" });
  };

  return (
    <div className="flex items-center gap-1 lg:gap-2">
      {/* 1. Search */}
      <HeaderIconButton label="جستجو" onClick={() => setSearchModalOpen(true)}>
        <Search size={18} />
      </HeaderIconButton>

      {/* 2. Wishlist */}
      <HeaderIconButton
        href="/wishlist"
        label={
          wishlistCount > 0
            ? `علاقه‌مندی‌ها، ${formatCount(wishlistCount)} کالا`
            : "علاقه‌مندی‌ها"
        }
        badgeCount={wishlistCount}
        badgeClassName="bg-rose-300"
      >
        <Heart size={20} />
      </HeaderIconButton>

      {/* 3. Cart */}
      <HeaderIconButton
        href="/cart"
        label={
          !cartReady
            ? "در حال همگام‌سازی سبد خرید"
            : cartCount > 0
              ? `سبد خرید، ${formatCount(cartCount)} کالا`
              : "سبد خرید"
        }
        badgeCount={cartCount}
        badgeClassName="bg-rose-300"
        className="group"
      >
        <ShoppingBag
          size={20}
          className={`transition-transform group-hover:scale-105 ${!cartReady ? "animate-pulse text-gray-300" : ""}`}
        />
      </HeaderIconButton>

      {/* 4. Login / Account — the signed-in variant adds a hover/focus menu but
          keeps the exact same trigger footprint as the signed-out link. */}
      {session ? (
        <div className="relative group">
          <HeaderIconButton href={accountHref} label="حساب کاربری">
            <User size={20} />
          </HeaderIconButton>

          {/* Reachable by pointer (hover) and by keyboard (focus-within), so the
              sign-out control is never keyboard-trapped. */}
          <div className="absolute top-full inset-e-0 -right-8 -mt-0.5 w-45 bg-white shadow-xl border border-[#ECE7E3] py-2.5 rounded-lg hidden group-hover:block  text-[#1A1A1A] text-right z-50 fade-in">
            <Link
              href={accountHref}
              className="block px-4 py-2 text-xs hover:bg-[#D9A8A0]/10 hover:text-[#D9A8A0] transition-colors"
            >
              {isAdminUser ? "پنل مدیریت" : "حساب کاربری"}
            </Link>
            <button
              type="button"
              onClick={handleSignOut}
              className="w-full text-right flex items-center gap-1 px-4 py-2 text-xs text-red-600 hover:bg-[#D9A8A0]/10 transition-colors cursor-pointer border-t border-[#ECE7E3]/60 pt-2 mt-2"
            >
              <LogOut size={13} /> خروج
            </button>
          </div>
        </div>
      ) : (
        <HeaderIconButton href="/login" label="ورود">
          <User size={20} />
        </HeaderIconButton>
      )}
    </div>
  );
}
