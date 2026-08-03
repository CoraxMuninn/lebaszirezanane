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

interface SortOption {
  value: string;
  label: string;
  disabled?: boolean;
  hint?: string;
}

const SORT_OPTIONS: SortOption[] = [
  { value: "newest", label: "جدیدترین" },
  { value: "featured", label: "محبوب‌ترین" },
  {
    value: "best_selling",
    label: "پرفروش‌ترین",
    disabled: true,
    hint: "به زودی",
  },
  {
    value: "most_viewed",
    label: "پربازدیدترین",
    disabled: true,
    hint: "به زودی",
  },
  { value: "price_asc", label: "ارزان‌ترین" },
  { value: "price_desc", label: "گران‌ترین" },
];

export default function SortFilter({ compact = false }: { compact?: boolean }) {
  const { sort, buildQueryUrl } = useShop();
  const router = useRouter();

  const selectedLabel = useMemo(
    () =>
      SORT_OPTIONS.find((opt) => opt.value === sort)?.label ||
      SORT_OPTIONS[0].label,
    [sort],
  );

  const handleValueChange = (value: string | null) => {
    if (!value) return;
    const option = SORT_OPTIONS.find((opt) => opt.value === value);
    if (option?.disabled) return;
    router.push(
      buildQueryUrl({ sort: value === "newest" ? null : value, page: 1 }),
    );
  };

  if (compact) {
    return (
      <Select dir="rtl" value={sort} onValueChange={handleValueChange}>
        <SelectTrigger
          aria-label="مرتب‌سازی"
          className="flex-1 !h-12 bg-white border-[#ECE7E3] text-xs font-semibold text-[#1A1A1A] px-4"
        >
          <SelectValue placeholder={selectedLabel} />
        </SelectTrigger>
        <SelectContent>
          {SORT_OPTIONS.map((option) => (
            <SelectItem
              key={option.value}
              value={option.value}
              disabled={option.disabled}
              className={option.disabled ? "opacity-50 cursor-not-allowed" : ""}
            >
              <span className="flex items-center justify-between gap-2 w-full">
                {option.label}
                {option.hint && (
                  <span className="text-[10px] text-[#6F6F6F]">{option.hint}</span>
                )}
              </span>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    );
  }

  return (
    <div className="space-y-2">
      <label
        htmlFor="sort-select"
        className="block text-xs font-bold text-[#1A1A1A] border-r-2 border-[#D9A8A0] pr-2"
      >
        مرتب‌سازی
      </label>
      <Select dir="rtl" value={sort} onValueChange={handleValueChange}>
        <SelectTrigger id="sort-select" className="w-full">
          <SelectValue placeholder={selectedLabel} />
        </SelectTrigger>
        <SelectContent>
          {SORT_OPTIONS.map((option) => (
            <SelectItem
              key={option.value}
              value={option.value}
              disabled={option.disabled}
              className={option.disabled ? "opacity-50 cursor-not-allowed" : ""}
            >
              <span className="flex items-center justify-between gap-2 w-full">
                {option.label}
                {option.hint && (
                  <span className="text-[10px] text-[#6F6F6F]">
                    {option.hint}
                  </span>
                )}
              </span>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
