"use client";

import React from "react";
import { useRouter } from "next/navigation";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useShop } from "../ShopContext";
import { formatCount } from "@/lib/formatPrice";

export default function SizeFilter() {
  const { size, availableSizes, filterCounts, buildQueryUrl } = useShop();
  const router = useRouter();

  const handleValueChange = (value: string | null) => {
    router.push(buildQueryUrl({ size: value || null, page: 1 }));
  };

  return (
    <div dir="rtl" className="space-y-2">
      <label
        htmlFor="size-select"
        className="block text-xs font-bold text-[#1A1A1A] border-r-2 border-[#D9A8A0] pr-2"
      ></label>
      <Select dir="rtl" value={size} onValueChange={handleValueChange}>
        <SelectTrigger id="size-select" className="w-full">
          <SelectValue placeholder="انتخاب سایز" />
        </SelectTrigger>
        <SelectContent>
          {availableSizes.map((option) => {
            const count = filterCounts.sizeCounts[option] || 0;
            return (
              <SelectItem key={option} value={option}>
                <span className="flex items-center justify-between gap-3 w-full">
                  <span>{option}</span>
                  <span className="text-[10px] text-[#6F6F6F]">
                    ({formatCount(count)})
                  </span>
                </span>
              </SelectItem>
            );
          })}
        </SelectContent>
      </Select>
    </div>
  );
}
