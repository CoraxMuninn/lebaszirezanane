"use client";

import Link from "next/link";
import { useShop } from "../ShopContext";

/**
 * Normal HTML links exposing child categories on parent category pages
 * and top-level categories on the shop root. Ensures search engine crawlers
 * and users can navigate the category taxonomy without relying on select dropdowns.
 */
export default function SubcategoryNav() {
  const { categories, categoryPath, categorySlug } = useShop();

  const topCategory =
    categoryPath.length > 0
      ? categories.find((c) => c.slug === categoryPath[0].slug)
      : null;

  // When viewing a category (parent or child) that belongs to a parent with subcategories
  if (topCategory && topCategory.children && topCategory.children.length > 0) {
    const isParentActive = categorySlug === topCategory.slug;
    return (
      <nav
        aria-label="دسته‌بندی‌های مرتبط"
        className="flex flex-wrap gap-2.5 mb-8 pb-4 border-b border-[#ECE7E3]/40"
      >
        <Link
          href={`/shop/${topCategory.slug}`}
          className={`text-xs px-4 py-2 sharp-corners border transition-all ${
            isParentActive
              ? "bg-[#1A1A1A] text-white border-transparent font-semibold"
              : "bg-[#FAF8F6] text-[#1A1A1A] border-[#ECE7E3] hover:border-[#D9A8A0]"
          }`}
        >
          همه مدل‌های {topCategory.name}
        </Link>
        {topCategory.children.map((sub) => {
          const isSubActive = categorySlug === sub.slug;
          return (
            <Link
              key={sub.id}
              href={`/shop/${sub.slug}`}
              className={`text-xs px-4 py-2 sharp-corners border transition-all ${
                isSubActive
                  ? "bg-[#1A1A1A] text-white border-transparent font-semibold"
                  : "bg-[#FAF8F6] text-[#1A1A1A] border-[#ECE7E3] hover:border-[#D9A8A0]"
              }`}
            >
              {sub.name}
            </Link>
          );
        })}
      </nav>
    );
  }

  // When on root /shop (no category selected)
  if (categoryPath.length === 0 && categories.length > 0) {
    return (
      <nav
        aria-label="دسته‌بندی‌های اصلی"
        className="flex flex-wrap gap-2.5 mb-8 pb-4 border-b border-[#ECE7E3]/40"
      >
        <Link
          href="/shop"
          className="text-xs bg-[#1A1A1A] text-white px-4 py-2 sharp-corners border border-transparent font-semibold"
        >
          همه محصولات
        </Link>
        {categories.map((cat) => (
          <Link
            key={cat.id}
            href={`/shop/${cat.slug}`}
            className="text-xs bg-[#FAF8F6] text-[#1A1A1A] px-4 py-2 border border-[#ECE7E3] hover:border-[#D9A8A0] transition-colors sharp-corners"
          >
            {cat.name}
          </Link>
        ))}
      </nav>
    );
  }

  return null;
}
