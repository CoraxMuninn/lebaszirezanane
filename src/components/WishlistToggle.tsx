"use client";

import React, { useRef, useState } from "react";
import { useApp } from "@/context/AppContext";
import { Heart } from "lucide-react";

interface WishlistToggleProps {
  productId: string;
}

export default function WishlistToggle({ productId }: WishlistToggleProps) {
  const { toggleWishlist, isInWishlist } = useApp();
  const active = isInWishlist(productId);
  const [popping, setPopping] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleToggle = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(productId);
    // Pop animation on add
    if (!active) {
      setPopping(true);
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => setPopping(false), 450);
    }
  };

  return (
    <button
      onClick={handleToggle}
      className={`w-10 h-10 md:w-auto md:h-auto flex items-center justify-center md:block p-0 md:p-1.5 rounded-full border shadow-md transition-all duration-200 cursor-pointer touch-press ${
        popping ? "heart-pop" : ""
      } ${
        active
          ? "bg-white border-[#D9A8A0] text-[#D9A8A0] md:scale-105"
          : "bg-white/80 border-[#ECE7E3] text-gray-400 hover:text-[#D9A8A0] hover:bg-white"
      }`}
      aria-label={active ? "حذف از علاقه‌مندی‌ها" : "افزودن به علاقه‌مندی‌ها"}
      aria-pressed={active}
    >
      <Heart size={16} className="md:size-3.5" fill={active ? "currentColor" : "none"} />
    </button>
  );
}
