"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import { ShoppingBag, BookOpen, Heart, User, Store } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { isAtLeastAdmin } from "@/lib/rbac";
import { formatCount } from "@/lib/formatPrice";

interface BottomNavProps {
  onOpenCart: () => void;
}

/**
 * Mobile-only fixed bottom navigation (hidden on md+).
 * RTL DOM order renders items right→left: Shop, Articles, Wishlist, Account, Cart.
 */
export default function BottomNav({ onOpenCart }: BottomNavProps) {
  const pathname = usePathname();
  const { data: session } = useSession();
  const { cart, cartReady, wishlist } = useApp();

  const cartCount = cartReady
    ? cart.reduce((acc, item) => acc + item.quantity, 0)
    : 0;
  const accountHref = session
    ? isAtLeastAdmin(session.user?.role)
      ? "/admin"
      : "/account"
    : "/login";

  const itemBase =
    "relative flex flex-col items-center justify-center gap-1 flex-1 pt-1.5 pb-1 transition-all duration-200";

  const isActive = (href: string) =>
    href === "/shop" ? pathname.startsWith("/shop") : pathname.startsWith(href);

  const linkClass = (active: boolean) =>
    `${itemBase} ${active ? "text-white bg-rose-400/80 rounded-full m-2" : "text-black/80 active:text-black"}`;

  return (
    <nav
      dir="rtl"
      aria-label="ناوبری پایین صفحه"
      className="md:hidden fixed bottom-1 inset-x-3 z-40 rounded-full bg-rose-200/55 backdrop-blur-3xl"
    >
      <div className="flex items-stretch h-15">
        {/* 1. Shop (rightmost) */}
        <Link href="/shop" className={linkClass(isActive("/shop"))}>
          <Store size={19} strokeWidth={isActive("/shop") ? 2 : 1.6} />
          <span className="text-[10px] font-semibold">فروشگاه</span>
        </Link>

        {/* 2. Articles */}
        <Link href="/blog" className={linkClass(isActive("/blog"))}>
          <BookOpen size={19} strokeWidth={isActive("/blog") ? 2 : 1.6} />
          <span className="text-[10px] font-semibold">مقالات</span>
        </Link>

        {/* 3. Wishlist */}
        <Link href="/wishlist" className={linkClass(isActive("/wishlist"))}>
          <span className="relative">
            <Heart size={19} strokeWidth={isActive("/wishlist") ? 2 : 1.6} />
            {wishlist.length > 0 && (
              <span className="absolute -top-0.5 -left-2 min-w-4 h-4 px-0.5 bg-rose-50 text-rose-500 text-[9px] rounded-full border border-rose-400 flex items-center justify-center font-bold">
                {formatCount(wishlist.length)}
              </span>
            )}
          </span>
          <span className="text-[10px] font-semibold">علاقه‌مندی</span>
        </Link>

        {/* 4. Account */}
        <Link
          href={accountHref}
          className={linkClass(
            isActive("/account") || isActive("/login") || isActive("/admin"),
          )}
        >
          <User
            size={19}
            strokeWidth={
              isActive("/account") || isActive("/login") || isActive("/admin")
                ? 2
                : 1.6
            }
          />
          <span className="text-[10px] font-semibold">حساب</span>
        </Link>

        {/* 5. Cart (leftmost) — opens the cart drawer */}
        <button
          onClick={onOpenCart}
          className={linkClass(false)}
          aria-label={
            cartReady
              ? `سبد خرید، ${formatCount(cartCount)} کالا`
              : "در حال همگام‌سازی سبد خرید"
          }
          aria-busy={!cartReady}
          aria-haspopup="dialog"
        >
          <span className="relative">
            <ShoppingBag
              size={19}
              strokeWidth={1.6}
              className={!cartReady ? "animate-pulse text-gray-300" : ""}
            />
            {cartCount > 0 && (
              <span className="absolute -top-1.5 -left-2 min-w-4 h-4 px-0.5 bg-[#D9A8A0] text-white text-[9px] rounded-full flex items-center justify-center font-bold">
                {formatCount(cartCount)}
              </span>
            )}
          </span>
          <span className="text-[10px] font-semibold">سبد خرید</span>
        </button>
      </div>
    </nav>
  );
}
