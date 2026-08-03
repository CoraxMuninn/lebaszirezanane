"use client";

import { ShopProvider } from "./ShopContext";
import ShopBreadcrumbs from "./components/ShopBreadcrumbs";
import ShopHeader from "./components/ShopHeader";
import SubcategoryNav from "./components/SubcategoryNav";
import CategoryBuyingGuide from "./components/CategoryBuyingGuide";
import CategoryRelatedGuides from "./components/CategoryRelatedGuides";
import FilterSidebar from "./components/FilterSidebar";
import ProductGrid from "./components/ProductGrid";
import Pagination from "./components/Pagination";
import ActiveFilters from "./components/ActiveFilters";
import type { CategoryPayload, StorefrontProduct, CategoryCrumb } from "@/lib/types";
import type { CategoryContent } from "@/lib/categoryContent";
import type { PriceRange, ColorOption, FilterCounts } from "./ShopContext";

interface ShopClientProps {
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

/**
 * Thin shop orchestrator (mirrors the Admin module's `AdminClient.tsx`):
 * receives server-fetched data, wraps the page in `ShopProvider`, and composes
 * the extracted presentational sections. All business/data logic stays in
 * `ShopContext.tsx` and the components below.
 */
export default function ShopClient(props: ShopClientProps) {
  return (
    <ShopProvider {...props}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-10 text-right" dir="rtl">
        <ShopBreadcrumbs />
        <ShopHeader />
        <SubcategoryNav />

        {/* Grid Layout (Sidebar Filters + Products Grid) */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 lg:gap-10">
          <FilterSidebar />

          {/* LEFT SIDE: Products Grid */}
          <div className="lg:col-span-3 space-y-6">
            <ActiveFilters />
            <ProductGrid />
            <Pagination />
          </div>
        </div>

        {/* E-E-A-T Buying Guide and Real Customer FAQ Accordion */}
        <CategoryBuyingGuide />
        <CategoryRelatedGuides />
      </div>
    </ShopProvider>
  );
}
