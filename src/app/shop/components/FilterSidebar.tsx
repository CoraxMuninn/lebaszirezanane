"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { SlidersHorizontal, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useShop } from "../ShopContext";
import SortFilter from "./SortFilter";
import CategoryFilter from "./CategoryFilter";
import PriceFilter from "./PriceFilter";
import ColorFilter from "./ColorFilter";
import SizeFilter from "./SizeFilter";
import DimensionFilter from "./DimensionFilter";
import StockFilter from "./StockFilter";
import FeaturedFilter from "./FeaturedFilter";
import MobileFilterSheet from "./MobileFilterSheet";

export default function FilterSidebar() {
  const {
    searchQuery,
    categorySlug,
    sort,
    onlyFeatured,
    minPrice,
    maxPrice,
    size,
    color,
    dimension,
    inStock,
    buildQueryUrl,
  } = useShop();

  const hasActiveFilters = useMemo(
    () =>
      searchQuery ||
      categorySlug ||
      (sort && sort !== "newest") ||
      onlyFeatured ||
      minPrice !== null ||
      maxPrice !== null ||
      size ||
      color ||
      dimension ||
      inStock,
    [
      searchQuery,
      categorySlug,
      sort,
      onlyFeatured,
      minPrice,
      maxPrice,
      size,
      color,
      dimension,
      inStock,
    ],
  );

  const clearUrl = buildQueryUrl({
    category: null,
    search: null,
    sort: null,
    featured: null,
    minPrice: null,
    maxPrice: null,
    size: null,
    color: null,
    dimension: null,
    inStock: null,
    page: 1,
  });

  return (
    <>
      {/* Mobile toolbar: filters bottom-sheet trigger + quick sort */}
      <div className="lg:hidden mb-6 flex items-stretch gap-2.5">
        <MobileFilterSheet />
        <SortFilter compact />
      </div>

      {/* Desktop sidebar */}
      <aside className="hidden lg:block lg:col-span-1 bg-[#FAF8F6] border border-[#ECE7E3] sharp-corners h-fit lg:sticky lg:top-36 shadow-sm">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-[#ECE7E3]">
          <div className="flex items-center gap-2">
            <SlidersHorizontal size={16} className="text-[#D9A8A0]" />
            <h2 className="text-sm font-bold text-[#1A1A1A]">فیلترها</h2>
          </div>
          {hasActiveFilters && (
            <Link href={clearUrl}>
              <Button
                variant="ghost"
                size="sm"
                className="h-8 px-2 text-[10px] font-semibold text-[#D9A8A0] hover:text-[#c3948b] hover:bg-transparent gap-1"
              >
                <X size={12} />
                پاک کردن
              </Button>
            </Link>
          )}
        </div>

        <ScrollArea className="h-[calc(100vh-220px)]">
          <div className="p-5 space-y-6">
            <SortFilter />

            <FilterSection title="">
              <CategoryFilter />
            </FilterSection>

            <FilterSection title="موجودی">
              <div className="space-y-3">
                <StockFilter />
                <FeaturedFilter />
              </div>
            </FilterSection>

            <FilterSection title="محدوده قیمت">
              <PriceFilter
                key={`price-${minPrice ?? "min"}-${maxPrice ?? "max"}`}
              />
            </FilterSection>

            <FilterSection title="رنگ">
              <ColorFilter />
            </FilterSection>

            <FilterSection title="سایز">
              <SizeFilter />
            </FilterSection>
          </div>
        </ScrollArea>

        {hasActiveFilters && (
          <>
            <Separator className="bg-[#ECE7E3]" />
            <div className="p-5">
              <Link href={clearUrl} className="block">
                <Button
                  variant="outline"
                  className="w-full h-11 border-[#ECE7E3] text-[#6F6F6F] hover:text-[#D9A8A0] hover:border-[#D9A8A0] bg-white text-xs font-semibold"
                >
                  <X size={14} className="ml-2" />
                  پاک کردن همه فیلترها
                </Button>
              </Link>
            </div>
          </>
        )}
      </aside>
    </>
  );
}

function FilterSection({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-3">
      <Separator className="bg-[#ECE7E3]/60" />
      <h3 className="text-xs font-bold text-[#1A1A1A] border-r-2 border-[#D9A8A0] pr-2">
        {title}
      </h3>
      {children}
    </div>
  );
}
