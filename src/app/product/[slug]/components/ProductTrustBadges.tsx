"use client";

import { RotateCcw, ShieldCheck, Truck } from "lucide-react";
import { PRODUCT_TRUST_BADGES } from "../utils";

const iconMap = {
  truck: Truck,
  shield: ShieldCheck,
  rotate: RotateCcw,
} as const;

export default function ProductTrustBadges() {
  return (
    <div className="grid grid-cols-3 gap-2 lg:gap-3 pt-3.5 lg:pt-4 text-center border-t border-[#ECE7E3] text-[10px] text-[#6F6F6F] font-light">
      {PRODUCT_TRUST_BADGES.map((badge) => {
        const Icon = iconMap[badge.icon];
        return (
          <div
            key={badge.key}
            className="trust-mini group flex flex-col items-center p-2 border border-[#ECE7E3] sharp-corners bg-[#FAF8F6]"
          >
            <Icon
              size={16}
              className="trust-mini-icon text-[#D9A8A0] mb-1.5"
              aria-hidden="true"
            />
            <span className="font-semibold text-black">{badge.title}</span>
            <span className="text-[8px] text-gray-400 mt-0.5">{badge.description}</span>
          </div>
        );
      })}
    </div>
  );
}
