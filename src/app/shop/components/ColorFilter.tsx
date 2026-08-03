"use client";

import React, { useMemo } from "react";
import { useRouter } from "next/navigation";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useShop } from "../ShopContext";
import ColorSwatch from "@/components/product/ColorSwatch";
import { formatCount } from "@/lib/formatPrice";

export default function ColorFilter() {
  const { color, availableColors, filterCounts, buildQueryUrl } = useShop();
  const router = useRouter();

  const selectedColor = useMemo(
    () => availableColors.find((option) => option.color === color) ?? null,
    [availableColors, color],
  );

  const handleValueChange = (value: string | null) => {
    router.push(buildQueryUrl({ color: value || null, page: 1 }));
  };

  return (
    <div className="space-y-2">
      <label
        htmlFor="color-select"
        className="block text-xs font-bold text-[#1A1A1A] border-r-2 border-[#D9A8A0] pr-2"
      ></label>
      <Select dir="rtl" value={color} onValueChange={handleValueChange}>
        <SelectTrigger id="color-select" className="w-full">
          <SelectValue placeholder="انتخاب رنگ">
            {selectedColor && (
              <span className="flex items-center gap-2">
                <ColorSwatch
                  value={selectedColor.colorValue}
                  hoverValue={selectedColor.colorHoverValue}
                  label={selectedColor.colorName}
                  className="size-3"
                />
                <span>{selectedColor.colorName}</span>
              </span>
            )}
          </SelectValue>
        </SelectTrigger>
        <SelectContent>
          {availableColors.map((option) => {
            const count = filterCounts.colorCounts[option.color] || 0;
            return (
              <SelectItem key={option.color} value={option.color}>
                <span className="flex items-center justify-between gap-3 w-full">
                  <span className="flex items-center gap-2">
                    <ColorSwatch
                      value={option.colorValue}
                      hoverValue={option.colorHoverValue}
                      label={option.colorName}
                      className="size-3"
                    />
                    <span>{option.colorName}</span>
                  </span>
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
