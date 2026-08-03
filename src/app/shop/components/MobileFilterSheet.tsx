"use client";

import React from "react";
import { SlidersHorizontal, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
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

export default function MobileFilterSheet() {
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

  const hasActiveFilters =
    searchQuery ||
    categorySlug ||
    (sort && sort !== "newest") ||
    onlyFeatured ||
    minPrice !== null ||
    maxPrice !== null ||
    size ||
    color ||
    dimension ||
    inStock;

  const clearHref = buildQueryUrl({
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
    <Sheet>
      <SheetTrigger asChild>
        <Button
          variant="outline"
          className="lg:hidden flex-1 h-12 border-[#ECE7E3] bg-white text-[#1A1A1A] hover:bg-[#FAF8F6] hover:text-[#D9A8A0] hover:border-[#D9A8A0] justify-between px-4 touch-press"
        >
          <span className="flex items-center gap-2 text-xs font-semibold">
            <SlidersHorizontal size={16} />
            فیلترها
          </span>
          {hasActiveFilters && (
            <span className="w-2 h-2 bg-[#D9A8A0]" aria-hidden="true" />
          )}
        </Button>
      </SheetTrigger>
      <SheetContent
        side="bottom"
        className="h-[85dvh] max-h-[85dvh] w-full sm:max-w-none bg-[#FAF8F6] border-[#ECE7E3] p-0 rounded-t-2xl overflow-hidden"
      >
        {/* Grab handle */}
        <div className="pt-2.5 pb-0 flex justify-center shrink-0" aria-hidden="true">
          <span className="w-10 h-1 rounded-full bg-[#ECE7E3]" />
        </div>
        <SheetHeader className="px-5 py-3 border-b border-[#ECE7E3] shrink-0">
          <SheetTitle className="text-sm font-bold flex items-center gap-2">
            <SlidersHorizontal size={16} className="text-[#D9A8A0]" />
            فیلترها
          </SheetTitle>
        </SheetHeader>
        <ScrollArea className="flex-1 min-h-0">
          <div className="p-5 space-y-6">
            <SortFilter />
            <FilterSection title="دسته‌بندی" showSeparator>
              <CategoryFilter />
            </FilterSection>
            <FilterSection title="موجودی" showSeparator>
              <StockFilter />
            </FilterSection>
            <FilterSection title="محدوده قیمت" showSeparator>
              <PriceFilter key={`mobile-price-${minPrice ?? "min"}-${maxPrice ?? "max"}`} />
            </FilterSection>
            <FilterSection title="رنگ" showSeparator>
              <ColorFilter />
            </FilterSection>
            <FilterSection title="سایز" showSeparator>
              <SizeFilter />
            </FilterSection>
            <FilterSection title="اندازه / سایزبندی" showSeparator>
              <DimensionFilter />
            </FilterSection>
            <FilterSection title="ویژگی‌ها" showSeparator>
              <FeaturedFilter />
            </FilterSection>
          </div>
        </ScrollArea>
        <div className="p-4 border-t border-[#ECE7E3] bg-white flex flex-col gap-2 shrink-0 [padding-bottom:calc(1rem+env(safe-area-inset-bottom))]">
          <SheetClose asChild>
            <Button
              variant="default"
              className="w-full h-12 bg-[#1A1A1A] text-white hover:bg-[#D9A8A0] text-xs font-semibold touch-press"
            >
              اعمال فیلترها
            </Button>
          </SheetClose>
          {hasActiveFilters && (
            <SheetClose asChild>
              <a href={clearHref} className="block">
                <Button
                  variant="outline"
                  className="w-full h-11 border-[#ECE7E3] text-[#6F6F6F] hover:text-[#D9A8A0] hover:border-[#D9A8A0] text-xs font-semibold"
                >
                  <X size={14} className="ml-1.5" />
                  پاک کردن همه
                </Button>
              </a>
            </SheetClose>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}

function FilterSection({ title, children, showSeparator }: { title: string; children: React.ReactNode; showSeparator?: boolean }) {
  return (
    <div className="space-y-3">
      {showSeparator && <Separator className="bg-[#ECE7E3]/60" />}
      <h3 className="text-xs font-bold text-[#1A1A1A] border-r-2 border-[#D9A8A0] pr-2">{title}</h3>
      {children}
    </div>
  );
}
