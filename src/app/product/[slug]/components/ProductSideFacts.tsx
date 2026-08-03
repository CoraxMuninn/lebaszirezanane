"use client";

import { useProduct } from "../ProductContext";
import { getCategoryDisplayName } from "@/lib/categoryPath";

export default function ProductSideFacts() {
  const {
    product,
    productAvailable,
    maxStock,
    sizeDetails,
  } = useProduct();

  // Dynamic SKU: selected variant/size SKU, or nothing if unavailable
  const skuValue = sizeDetails?.sku || "";
  const hasSku = Boolean(skuValue);

  // Dynamic inventory status using real inventory logic
  let inventoryStatusText = "موجود";
  if (!productAvailable) {
    inventoryStatusText = "ناموجود";
  } else if (maxStock > 0 && maxStock <= 3) {
    inventoryStatusText = "موجودی محدود";
  }

  // Dynamic category using existing hierarchy helper
  const categoryDisplay = product.category
    ? getCategoryDisplayName(product.category)
    : "بدون دسته";

  return (
    <div className="lg:col-span-4 bg-[#FAF8F6] border border-[#ECE7E3] p-4 lg:p-5 sharp-corners space-y-2 lg:space-y-4 shadow-sm text-xs font-light">
      <div className="flex justify-between py-2 lg:py-2.5 border-b border-[#ECE7E3]/60">
        <span className="text-gray-400">کد محصول:</span>
        <strong className="text-[#1A1A1A] font-mono">
          {hasSku ? skuValue : "—"}
        </strong>
      </div>
      <div className="flex justify-between py-2 lg:py-2.5 border-b border-[#ECE7E3]/60">
        <span className="text-gray-400">دسته:</span>
        <strong className="text-[#1A1A1A]">{categoryDisplay}</strong>
      </div>
      <div className="flex justify-between py-2 lg:py-2.5 border-b border-[#ECE7E3]/60">
        <span className="text-gray-400">موجودی:</span>
        <strong
          className={`font-bold ${
            !productAvailable
              ? "text-red-600"
              : maxStock > 0 && maxStock <= 3
                ? "text-amber-600"
                : "text-emerald-700"
          }`}
        >
          {inventoryStatusText}
        </strong>
      </div>
      <div className="flex justify-between py-2 lg:py-2.5 border-b border-[#ECE7E3]/60">
        <span className="text-gray-400">ارسال از:</span>
        <strong className="text-[#1A1A1A]">تهران</strong>
      </div>
      <div className="flex justify-between py-2 lg:py-2.5">
        <span className="text-gray-400">زمان ارسال:</span>
        <strong className="text-[#1A1A1A]">۱ تا ۳ روز کاری</strong>
      </div>
    </div>
  );
}
