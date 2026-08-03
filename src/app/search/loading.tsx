import React from "react";

/** Skeleton shown while the server streams the full search results page. */
export default function SearchLoading() {
  return (
    <div
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-10 text-right animate-pulse"
      dir="rtl"
      role="status"
      aria-label="در حال بارگذاری نتایج جست‌وجو"
    >
      <div className="h-3 w-28 bg-[#F1EDEA] mb-6" />
      <div className="mb-8 border-b border-[#ECE7E3] pb-6">
        <div className="h-7 w-64 max-w-full bg-[#F1EDEA]" />
        <div className="mt-3 h-3 w-80 max-w-full bg-[#F5F2F0]" />
      </div>
      <div className="mb-8 flex flex-col sm:flex-row gap-3">
        <div className="h-11 flex-1 bg-[#F5F2F0]" />
        <div className="h-11 w-full sm:w-28 bg-[#F1EDEA]" />
      </div>
      <div className="space-y-12 md:space-y-16">
        <div>
          <div className="mb-6 h-5 w-44 bg-[#F1EDEA]" />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4 lg:gap-6">
            {Array.from({ length: 4 }).map((_, index) => (
              <div key={index} className="border border-[#ECE7E3] bg-white sharp-corners">
                <div className="aspect-[3/4] bg-[#F1EDEA]" />
                <div className="space-y-2 p-3 sm:p-4">
                  <div className="h-2.5 w-1/3 bg-[#F5F2F0]" />
                  <div className="h-3 w-4/5 bg-[#F1EDEA]" />
                  <div className="h-3 w-1/2 bg-[#F5F2F0] pt-2" />
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="hidden sm:block">
          <div className="mb-6 h-5 w-40 bg-[#F1EDEA]" />
          <div className="grid grid-cols-2 gap-6 lg:grid-cols-3 lg:gap-8">
            {Array.from({ length: 3 }).map((_, index) => (
              <div key={index} className="border border-[#ECE7E3]/60 bg-white p-3.5 sharp-corners">
                <div className="aspect-[16/10] bg-[#F1EDEA]" />
                <div className="space-y-2 pt-4">
                  <div className="h-2.5 w-1/4 bg-[#F5F2F0]" />
                  <div className="h-3 w-3/4 bg-[#F1EDEA]" />
                  <div className="h-2.5 w-full bg-[#F5F2F0]" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
