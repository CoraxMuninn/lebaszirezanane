"use client";

import React from "react";
import Link from "next/link";
import { Grid3X3, SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useShop } from "../ShopContext";

export default function EmptyResults() {
  const { buildQueryUrl } = useShop();

  return (
    <div className="py-20 md:py-28 text-center bg-[#FAF8F6] border border-[#ECE7E3] sharp-corners px-6" dir="rtl">
      <div className="inline-flex items-center justify-center w-16 h-16 bg-white border border-[#ECE7E3] mb-6">
        <Grid3X3 size={28} className="text-[#D9A8A0]" />
      </div>
      <h2 className="text-lg md:text-xl font-light text-[#1A1A1A] font-serif mb-3">
        محصولی با این فیلترها یافت نشد
      </h2>
      <p className="text-xs md:text-sm text-[#6F6F6F] font-light max-w-md mx-auto leading-relaxed mb-8">
        فیلترهای انتخابی شما هیچ محصولی را پوشش نمی‌دهد. می‌توانید فیلترها را تغییر دهید یا همه محصولات را مشاهده کنید.
      </p>
      <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
        <Link href={buildQueryUrl({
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
        })}>
          <Button
            variant="outline"
            className="h-11 px-6 border-[#ECE7E3] text-[#6F6F6F] hover:text-[#D9A8A0] hover:border-[#D9A8A0] bg-white text-xs font-semibold"
          >
            <SlidersHorizontal size={14} className="ml-2" />
            پاک کردن فیلترها
          </Button>
        </Link>
        <Link href="/shop">
          <Button className="h-11 px-6 bg-[#1A1A1A] text-white hover:bg-[#D9A8A0] text-xs font-semibold">
            نمایش همه محصولات
          </Button>
        </Link>
      </div>
    </div>
  );
}
