import Image from "next/image";
import { PackageSearch } from "lucide-react";
import type { DashboardLowStockProduct } from "@/lib/types";
import type { StockLevel } from "@/lib/inventoryConfig";
import { formatCount } from "@/lib/formatPrice";

interface LowStockProductsProps {
  products: DashboardLowStockProduct[];
}

function stockStatus(level: StockLevel, stock: number) {
  if (level === "healthy") return { label: "موجودی مناسب", className: "bg-green-50 text-green-700 ring-green-200" };
  if (level === "attention") return { label: "نیازمند توجه", className: "bg-yellow-50 text-yellow-700 ring-yellow-200" };
  if (level === "low") return { label: "موجودی کم", className: "bg-orange-50 text-orange-700 ring-orange-200" };
  return { label: stock === 0 ? "ناموجود" : "بحرانی", className: "bg-red-50 text-red-700 ring-red-200" };
}

export default function LowStockProducts({ products }: LowStockProductsProps) {
  if (products.length === 0) {
    return (
      <div className="flex min-h-52 flex-col items-center justify-center gap-2 border border-dashed border-[#ECE7E3] bg-[#FAF8F6] text-center">
        <PackageSearch size={24} className="text-[#D9A8A0]" />
        <p className="text-[10px] text-gray-500">محصولی در انبار ثبت نشده است.</p>
      </div>
    );
  }

  return (
    <ul className="divide-y divide-[#ECE7E3]">
      {products.map((product) => {
        const status = stockStatus(product.stockLevel, product.stock);
        return (
          <li key={product.id} className="grid grid-cols-[3rem_1fr_auto] items-center gap-3 py-3 first:pt-0 last:pb-0">
            <div className="relative size-12 overflow-hidden border border-[#ECE7E3] bg-[#FAF8F6]">
              <Image
                src={product.image}
                alt={product.title}
                fill
                sizes="48px"
                className="object-cover"
              />
            </div>
            <div className="min-w-0">
              <h4 className="truncate text-[11px] font-semibold text-[#1A1A1A]">{product.title}</h4>
              <p className="mt-1 truncate text-[9px] text-gray-500">{product.categoryName}</p>
            </div>
            <div className="text-left">
              <strong className="block font-mono text-sm text-[#1A1A1A]">
                {formatCount(product.stock)}
              </strong>
              <span className={`mt-1 inline-flex px-2 py-0.5 text-[8px] font-semibold ring-1 ring-inset ${status.className}`}>
                {status.label}
              </span>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
