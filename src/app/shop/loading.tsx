import React from "react";

export default function ShopLoading() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-10 text-right" dir="rtl">
      {/* Breadcrumb Skeleton */}
      <div className="h-4 w-40 md:w-48 skeleton-shimmer mb-6 sharp-corners"></div>

      {/* Title Skeleton */}
      <div className="space-y-2 mb-6 md:mb-10">
        <div className="h-7 md:h-8 w-52 md:w-64 skeleton-shimmer sharp-corners"></div>
        <div className="h-4 w-full max-w-96 skeleton-shimmer sharp-corners"></div>
      </div>

      {/* Mobile toolbar skeleton (filters + sort) */}
      <div className="lg:hidden flex gap-2.5 mb-6">
        <div className="h-12 flex-1 skeleton-shimmer sharp-corners"></div>
        <div className="h-12 flex-1 skeleton-shimmer sharp-corners"></div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 lg:gap-10">

        {/* Sidebar Skeleton (desktop only) */}
        <div className="hidden lg:block lg:col-span-1 bg-[#FAF8F6] p-6 border border-[#ECE7E3] sharp-corners space-y-8 h-fit">
          <div className="h-6 w-full skeleton-shimmer sharp-corners"></div>
          <div className="space-y-3">
            <div className="h-4 w-20 skeleton-shimmer sharp-corners"></div>
            <div className="h-4 w-full skeleton-shimmer sharp-corners"></div>
            <div className="h-4 w-32 skeleton-shimmer sharp-corners"></div>
          </div>
          <div className="space-y-3">
            <div className="h-4 w-24 skeleton-shimmer sharp-corners"></div>
            <div className="h-4 w-full skeleton-shimmer sharp-corners"></div>
            <div className="h-4 w-full skeleton-shimmer sharp-corners"></div>
          </div>
        </div>

        {/* Product Grid Skeleton — mirrors the real card ratios so there is
            zero layout shift when products stream in */}
        <div className="lg:col-span-3">
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4 md:gap-6">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div key={idx} className="space-y-2.5 md:space-y-3">
                <div className="skeleton-shimmer aspect-[3/4] md:aspect-auto md:h-80 sharp-corners relative"></div>
                <div className="space-y-2">
                  <div className="h-3 w-14 skeleton-shimmer sharp-corners"></div>
                  <div className="h-4 w-full skeleton-shimmer sharp-corners"></div>
                  <div className="h-4 w-24 skeleton-shimmer sharp-corners"></div>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
