"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Menu } from "lucide-react";

interface MobileHeaderProps {
  onOpenMenu: () => void;
  /** When true (a drawer is open) the header stays visible. */
  pinned: boolean;
}

/**
 * Mobile-only top bar (hidden on md+). Fixed, backdrop-blurred, and hides
 * itself with a GPU transform while scrolling down / re-appears on scroll up.
 */
export default function MobileHeader({
  onOpenMenu,
  pinned,
}: MobileHeaderProps) {
  const [hidden, setHidden] = useState(false);
  const lastY = useRef(0);
  const ticking = useRef(false);

  useEffect(() => {
    const onScroll = () => {
      if (ticking.current) return;
      ticking.current = true;
      requestAnimationFrame(() => {
        const y = window.scrollY;
        const delta = y - lastY.current;
        // Hide only after passing the header height, with a small hysteresis
        // so tiny scroll jitters don't toggle it.
        if (y > 96 && delta > 6) setHidden(true);
        else if (delta < -6 || y <= 96) setHidden(false);
        lastY.current = y;
        ticking.current = false;
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      dir="rtl"
      className={`md:hidden fixed top-1 inset-x-2 rounded-full z-40 bg-white/75 backdrop-blur-3xl border-b border-[#ECE7E3]/70 transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] will-change-transform ${
        hidden && !pinned ? "-translate-y-full" : "translate-y-0"
      }`}
      style={{ paddingTop: "env(safe-area-inset-top)" }}
    >
      <div className="h-13 pr-4 flex items-center justify-between">
        {/* Hamburger — top right (first in RTL flow) */}
        <button
          onClick={onOpenMenu}
          className="w-10 h-10 -mr-2 flex items-center justify-center text-[#1A1A1A] active:text-[#D9A8A0] transition-colors"
          aria-label="باز کردن منو"
          aria-haspopup="dialog"
        >
          <Menu size={22} strokeWidth={1.75} />
        </button>

        {/* Brand logo — Logo Option 1, top left */}
        <Link href="/" className="flex items-center" aria-label="صفحه اصلی">
          <Image
            src="/brand/logo-header.svg"
            alt="Lebaszirzanane — لباس زیر زنانه باکیفیت"
            width={128}
            height={27}
            priority
            className="h-9 w-auto object-contain"
          />
        </Link>
      </div>
    </header>
  );
}
