"use client";

import React, { useCallback, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Slider } from "@/components/ui/slider";
import { useShop } from "../ShopContext";
import { formatToman } from "@/lib/formatPrice";

function formatPrice(value: number): string {
  return formatToman(value);
}

export default function PriceFilter() {
  const { minPrice, maxPrice, priceRange, buildQueryUrl } = useShop();
  const router = useRouter();

  const committedMin = minPrice ?? priceRange.min;
  const committedMax = maxPrice ?? priceRange.max;

  const [localValues, setLocalValues] = useState([committedMin, committedMax]);
  const debounceRef = useRef<NodeJS.Timeout | null>(null);

  const navigate = useCallback(
    (values: number[]) => {
      const [nextMin, nextMax] = values;
      const isFullRange =
        nextMin <= priceRange.min && nextMax >= priceRange.max;
      const url = buildQueryUrl({
        minPrice: isFullRange ? null : nextMin,
        maxPrice: isFullRange ? null : nextMax,
        page: 1,
      });
      router.push(url);
    },
    [buildQueryUrl, priceRange, router],
  );

  const handleValueChange = useCallback(
    (value: number | readonly number[]) => {
      const values = Array.isArray(value) ? [...value] : [value];
      setLocalValues(values);
      if (debounceRef.current) clearTimeout(debounceRef.current);
      debounceRef.current = setTimeout(() => {
        navigate(values);
      }, 250);
    },
    [navigate],
  );

  const range = priceRange.max - priceRange.min || 1;
  const step = Math.max(1000, Math.round(range / 100));

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between text-[10px] text-[#6F6F6F] font-light">
        <span className="font-mono">{formatPrice(localValues[1])} تومان</span>
        <span className="font-mono">{formatPrice(localValues[0])} تومان</span>
      </div>
      <Slider
        dir="rtl"
        value={localValues}
        min={priceRange.min}
        max={priceRange.max}
        step={step}
        onValueChange={handleValueChange}
        aria-label="محدوده قیمت"
      />
      <div className="flex items-center justify-between text-[10px] text-[#6F6F6F] font-light font-mono">
        <span>{formatPrice(priceRange.max)}</span>
        <span>{formatPrice(priceRange.min)}</span>
      </div>
    </div>
  );
}
