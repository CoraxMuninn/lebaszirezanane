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

export default function DimensionFilter() {
  const { dimension, availableDimensions, filterCounts, buildQueryUrl } =
    useShop();
  const router = useRouter();

  const handleValueChange = (value: string | null) => {
    router.push(buildQueryUrl({ dimension: value || null, page: 1 }));
  };

  return (
    <div className="space-y-2">
      <label
        htmlFor="dimension-select"
        className="block text-xs font-bold text-[#1A1A1A] border-r-2 border-[#D9A8A0] pr-2"
      ></label>
      <Select dir="rtl" value={dimension} onValueChange={handleValueChange}>
        <SelectTrigger id="dimension-select" className="w-full">
          <SelectValue placeholder="انتخاب اندازه" />
        </SelectTrigger>
        <SelectContent>
          {availableDimensions.map((option) => {
            const count = filterCounts.dimensionCounts[option] || 0;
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
