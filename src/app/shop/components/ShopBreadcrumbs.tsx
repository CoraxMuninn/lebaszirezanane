"use client";

import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { useShop } from "../ShopContext";

/**
 * Hierarchy-aware shop breadcrumb. For a subcategory it renders
 * خانه ← فروشگاه ← سوتین ← فنردار (never just «فنردار»).
 */
export default function ShopBreadcrumbs() {
  const { categoryPath } = useShop();

  return (
    <nav
      aria-label="breadcrumb"
      className="flex items-center gap-1.5 text-xs text-[#6F6F6F] mb-6 font-light"
    >
      <Link href="/" className="hover:text-[#D9A8A0] transition-colors">
        خانه
      </Link>
      <ChevronRight size={12} className="rotate-180 text-gray-300" />
      <Link href="/shop" className="hover:text-[#D9A8A0] transition-colors">
        فروشگاه
      </Link>
      {categoryPath.map((crumb, index) => {
        const isLast = index === categoryPath.length - 1;
        return (
          <span key={crumb.id} className="flex items-center gap-1.5">
            <ChevronRight size={12} className="rotate-180 text-gray-300" />
            {isLast ? (
              <span className="text-[#D9A8A0]">{crumb.name}</span>
            ) : (
              <Link href={`/shop/${crumb.slug}`} className="hover:text-[#D9A8A0] transition-colors">
                {crumb.name}
              </Link>
            )}
          </span>
        );
      })}
    </nav>
  );
}
