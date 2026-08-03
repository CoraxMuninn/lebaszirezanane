"use client";

import React, { createContext, useContext } from "react";
import type { CategoryPayload, StorefrontProduct, CategoryCrumb } from "@/lib/types";
import type { CategoryContent } from "@/lib/categoryContent";

export interface ShopFilters {
  searchQuery: string;
  categorySlug: string;
  sort: string;
  onlyFeatured: boolean;
  minPrice: number | null;
  maxPrice: number | null;
  page: number;
  limit: number;
  size: string;
  color: string;
  dimension: string;
  inStock: boolean;
}

export interface ColorOption {
  color: string;
  colorName: string;
  colorValue: string;
  colorHoverValue: string;
}

export interface PriceRange {
  min: number;
  max: number;
}

export interface FilterCounts {
  sizeCounts: Record<string, number>;
  colorCounts: Record<string, number>;
  dimensionCounts: Record<string, number>;
}

export interface ShopContextValue extends ShopFilters {
  categories: CategoryPayload[];
  /** Full parent→child path of the selected category ([] when none). */
  categoryPath: CategoryCrumb[];
  activeCategoryContent?: CategoryContent | null;
  products: StorefrontProduct[];
  totalProducts: number;
  totalPages: number;
  priceRange: PriceRange;
  availableSizes: string[];
  availableColors: ColorOption[];
  availableDimensions: string[];
  filterCounts: FilterCounts;
  buildQueryUrl: (newParams: Record<string, string | number | null | boolean>) => string;
}

const ShopContext = createContext<ShopContextValue | null>(null);

export function useShop(): ShopContextValue {
  const ctx = useContext(ShopContext);
  if (!ctx) {
    throw new Error("useShop must be used within a <ShopProvider>");
  }
  return ctx;
}

interface ShopProviderProps extends ShopFilters {
  children: React.ReactNode;
  categories: CategoryPayload[];
  categoryPath: CategoryCrumb[];
  activeCategoryContent?: CategoryContent | null;
  products: StorefrontProduct[];
  totalProducts: number;
  totalPages: number;
  priceRange: PriceRange;
  availableSizes: string[];
  availableColors: ColorOption[];
  availableDimensions: string[];
  filterCounts: FilterCounts;
}

export function ShopProvider({
  children,
  categories,
  categoryPath,
  activeCategoryContent,
  products,
  totalProducts,
  totalPages,
  priceRange,
  availableSizes,
  availableColors,
  availableDimensions,
  filterCounts,
  searchQuery,
  categorySlug,
  sort,
  onlyFeatured,
  minPrice,
  maxPrice,
  page,
  limit,
  size,
  color,
  dimension,
  inStock,
}: ShopProviderProps) {
  const buildQueryUrl = (newParams: Record<string, string | number | null | boolean>) => {
    const combined = {
      category: categorySlug || null,
      search: searchQuery || null,
      sort: sort !== "newest" ? sort : null,
      featured: onlyFeatured ? "true" : null,
      minPrice: minPrice || null,
      maxPrice: maxPrice || null,
      size: size || null,
      color: color || null,
      dimension: dimension || null,
      inStock: inStock ? "true" : null,
      page: page !== 1 ? page : null,
      ...newParams,
    };

    const qs = Object.entries(combined)
      .filter(([, v]) => v !== null && v !== "")
      .map(([k, v]) => `${k}=${encodeURIComponent(String(v))}`)
      .join("&");

    return `/shop?${qs}`;
  };

  const value: ShopContextValue = {
    categories,
    categoryPath,
    activeCategoryContent,
    products,
    totalProducts,
    totalPages,
    priceRange,
    availableSizes,
    availableColors,
    availableDimensions,
    filterCounts,
    searchQuery,
    categorySlug,
    sort,
    onlyFeatured,
    minPrice,
    maxPrice,
    page,
    limit,
    size,
    color,
    dimension,
    inStock,
    buildQueryUrl,
  };

  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>;
}
