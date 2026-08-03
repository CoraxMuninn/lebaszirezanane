"use client";

import React, { useMemo } from "react";
import { useRouter } from "next/navigation";
import { X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useShop } from "../ShopContext";
import { formatToman } from "@/lib/formatPrice";

function formatPrice(value: number): string {
  return formatToman(value);
}

export default function ActiveFilters() {
  const {
    searchQuery,
    categorySlug,
    categoryPath,
    sort,
    minPrice,
    maxPrice,
    size,
    color,
    availableColors,
    dimension,
    inStock,
    onlyFeatured,
    buildQueryUrl,
  } = useShop();
  const router = useRouter();

  const chips = useMemo(() => {
    const items: { label: string; url: string; key: string }[] = [];

    if (searchQuery) {
      items.push({
        label: `جستجو: ${searchQuery}`,
        url: buildQueryUrl({ search: null, page: 1 }),
        key: "search",
      });
    }

    if (categorySlug) {
      // Full hierarchy label, e.g. «سوتین / فنردار» — never the bare child name.
      const name = categoryPath.map((crumb) => crumb.name).join(" / ") || categorySlug;
      items.push({
        label: name,
        url: buildQueryUrl({ category: null, page: 1 }),
        key: "category",
      });
    }

    if (sort && sort !== "newest") {
      const sortLabels: Record<string, string> = {
        featured: "محبوب‌ترین",
        best_selling: "پرفروش‌ترین",
        most_viewed: "پربازدیدترین",
        price_asc: "ارزان‌ترین",
        price_desc: "گران‌ترین",
      };
      items.push({
        label: sortLabels[sort] || sort,
        url: buildQueryUrl({ sort: null, page: 1 }),
        key: "sort",
      });
    }

    if (minPrice !== null || maxPrice !== null) {
      const min = minPrice ?? 0;
      const max = maxPrice ?? Infinity;
      const label =
        max === Infinity
          ? `از ${formatPrice(min)} تومان`
          : `${formatPrice(min)} – ${formatPrice(max)} تومان`;
      items.push({
        label,
        url: buildQueryUrl({ minPrice: null, maxPrice: null, page: 1 }),
        key: "price",
      });
    }

    if (size) {
      items.push({
        label: `سایز ${size}`,
        url: buildQueryUrl({ size: null, page: 1 }),
        key: "size",
      });
    }

    if (color) {
      const colorName = availableColors.find((c) => c.color === color)?.colorName || color;
      items.push({
        label: colorName,
        url: buildQueryUrl({ color: null, page: 1 }),
        key: "color",
      });
    }

    if (dimension) {
      items.push({
        label: `اندازه ${dimension}`,
        url: buildQueryUrl({ dimension: null, page: 1 }),
        key: "dimension",
      });
    }

    if (inStock) {
      items.push({
        label: "فقط موجود",
        url: buildQueryUrl({ inStock: false, page: 1 }),
        key: "inStock",
      });
    }

    if (onlyFeatured) {
      items.push({
        label: "ویژه",
        url: buildQueryUrl({ featured: false, page: 1 }),
        key: "featured",
      });
    }

    return items;
  }, [
    searchQuery,
    categorySlug,
    categoryPath,
    sort,
    minPrice,
    maxPrice,
    size,
    color,
    availableColors,
    dimension,
    inStock,
    onlyFeatured,
    buildQueryUrl,
  ]);

  if (chips.length === 0) return null;

  return (
    <div className="flex flex-wrap items-center gap-2" dir="rtl">
      {chips.map((chip) => (
        <Badge
          key={chip.key}
          variant="outline"
          className="cursor-pointer hover:bg-[#FAF8F6] hover:border-[#D9A8A0] hover:text-[#D9A8A0] transition-colors pr-2.5 pl-1.5"
          onClick={() => router.push(chip.url)}
        >
          <span className="text-[11px]">{chip.label}</span>
          <X size={12} className="mr-1.5" />
        </Badge>
      ))}
    </div>
  );
}
