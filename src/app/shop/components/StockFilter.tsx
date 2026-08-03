"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { Checkbox } from "@/components/ui/checkbox";
import { useShop } from "../ShopContext";

export default function StockFilter() {
  const { inStock, buildQueryUrl } = useShop();
  const router = useRouter();

  const handleCheckedChange = (checked: boolean) => {
    router.push(buildQueryUrl({ inStock: checked, page: 1 }));
  };

  return (
    <label dir="rtl" className="flex items-center gap-3 cursor-pointer group">
      <Checkbox
        id="stock-filter"
        checked={inStock}
        onCheckedChange={handleCheckedChange}
        aria-label="فقط کالاهای موجود"
      />
      <span className="text-xs font-light text-[#1A1A1A] group-hover:text-[#D9A8A0] transition-colors select-none">
        فقط کالاهای موجود
      </span>
    </label>
  );
}
