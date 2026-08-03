"use client";

import React, { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import HeaderAnnouncementBar from "./header/HeaderAnnouncementBar";
import HeaderLogo from "./header/HeaderLogo";
import HeaderNav from "./header/HeaderNav";
import HeaderActions from "./header/HeaderActions";

/**
 * Desktop header (hidden below `md`; phones/tablets use the separate
 * `MobileChrome` stack).
 *
 * Layout — a single 3-column grid:
 *
 *   [Logo] ------------ [Navigation] ------------ [Search][Wishlist][Cart][Login]
 *
 * The outer columns are sized `1fr` and the center column `auto`, so the two
 * side columns are always mathematically equal and the navigation is optically
 * centered in the container regardless of how wide the logo or the action
 * cluster grow. That is what a `justify-between` flex row cannot do — it
 * centers nothing, it only distributes free space (the previous implementation
 * was ~28px off-center).
 *
 * In RTL the inline-start column (logo) resolves to the right edge and the
 * inline-end column (actions) to the left edge automatically, so no direction
 * specific overrides are needed.
 */
export default function Header() {
  const [scrolled, setScrolled] = useState(false);

  const pathname = usePathname();
  const isHome = pathname === "/";

  // Handle header background on scroll
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 50) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <div
      className="hidden md:flex fixed top-0 left-0 right-0 z-40 flex-col border-0"
      dir="rtl"
    >
      {/* 1. TOP ANNOUNCEMENT BAR (Exactly as shown in reference) */}
      <HeaderAnnouncementBar />

      {/* 2. MAIN HEADER */}
      <header
        className={`transition-all duration-200  ${
          scrolled || !isHome
            ? "bg-white/80 backdrop-blur-xl text-[#1A1A1A] border-white/80 shadow-sm py-1.5"
            : "bg-white/80 text-[#1A1A1A] border-white/95 py-2.5"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 grid grid-cols-[1fr_auto_1fr] items-center gap-2 lg:gap-8">
          {/* INLINE-START (right in RTL): BRAND LOGO */}
          <div className="flex items-center justify-self-start">
            <HeaderLogo />
          </div>

          {/* CENTER: PRIMARY NAVIGATION */}
          <HeaderNav />

          {/* INLINE-END (left in RTL): ACTIONS — Search, Wishlist, Cart, Login */}
          <div className="flex items-center justify-self-end">
            <HeaderActions />
          </div>
        </div>
      </header>
    </div>
  );
}
