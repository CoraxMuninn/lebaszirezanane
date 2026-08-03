"use client";

import { Check } from "lucide-react";
import { formatCount } from "@/lib/formatPrice";

const STEPS = ["سبد خرید", "آدرس و ارسال", "پرداخت"] as const;

/**
 * Mobile-only checkout progress indicator (hidden on md+ so the desktop
 * layout is untouched). `current` is 0-based: 0 = cart, 1 = checkout, 2 = pay.
 */
export default function CheckoutSteps({ current }: { current: 0 | 1 | 2 }) {
  return (
    <ol
      dir="rtl"
      aria-label="مراحل خرید"
      className="md:hidden flex items-center justify-between gap-1 mb-4 bg-[#FAF8F6] border border-[#ECE7E3] sharp-corners px-3 py-2.5"
    >
      {STEPS.map((label, idx) => {
        const done = idx < current;
        const active = idx === current;
        return (
          <li key={label} className="flex items-center gap-1.5 flex-1 min-w-0">
            <span
              aria-hidden="true"
              className={`w-6 h-6 shrink-0 rounded-full flex items-center justify-center text-[10px] font-bold transition-colors ${
                done
                  ? "bg-[#D9A8A0] text-white"
                  : active
                  ? "bg-[#1A1A1A] text-white"
                  : "bg-white border border-[#ECE7E3] text-[#6F6F6F]"
              }`}
            >
              {done ? <Check size={12} strokeWidth={3} /> : formatCount((idx + 1))}
            </span>
            <span
              className={`text-[10px] truncate ${
                active ? "font-bold text-[#1A1A1A]" : done ? "font-semibold text-[#D9A8A0]" : "font-light text-[#6F6F6F]"
              }`}
              aria-current={active ? "step" : undefined}
            >
              {label}
            </span>
            {idx < STEPS.length - 1 && (
              <span
                aria-hidden="true"
                className={`h-px flex-1 mx-0.5 ${done ? "bg-[#D9A8A0]" : "bg-[#ECE7E3]"}`}
              />
            )}
          </li>
        );
      })}
    </ol>
  );
}
