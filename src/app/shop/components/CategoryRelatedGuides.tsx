"use client";

import React from "react";
import Link from "next/link";
import { useShop } from "../ShopContext";
import { REGISTERED_CORNERSTONE_ARTICLES } from "@/lib/articleRegistry";
import { BookOpen, ArrowLeft } from "lucide-react";

/**
 * Presentational component for Category Landing Pages displaying related
 * educational guides from the magazine. Strengthens topical authority
 * and internal PageRank flow between Category and Blog silos.
 */
export default function CategoryRelatedGuides() {
  const { categorySlug } = useShop();

  const related = REGISTERED_CORNERSTONE_ARTICLES.filter((a) =>
    categorySlug ? a.categorySlug === categorySlug : true,
  ).slice(0, 2);

  if (related.length === 0) {
    return null;
  }

  return (
    <section
      aria-label="مقالات و راهنماهای تخصصی مرتبط"
      className="mt-12 border-t border-[#ECE7E3] pt-10 text-right"
      dir="rtl"
    >
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <BookOpen size={20} className="text-[#D9A8A0]" aria-hidden="true" />
          <h3 className="text-base sm:text-lg font-serif font-light text-[#1A1A1A]">
            مقالات و راهنماهای تخصصی مرتبط
          </h3>
        </div>
        <Link
          href="/blog"
          className="text-xs text-[#D9A8A0] hover:text-[#1A1A1A] transition-colors flex items-center gap-1 font-medium"
        >
          <span>مشاهده کل مجله</span>
          <ArrowLeft size={13} aria-hidden="true" />
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {related.map((art) => (
          <div
            key={art.slug}
            className="group bg-white border border-[#ECE7E3] p-5 sharp-corners transition-shadow hover:shadow-md flex flex-col justify-between space-y-3"
          >
            <div className="space-y-2">
              <span className="text-[10px] text-[#D9A8A0] font-semibold tracking-wider uppercase block">
                THE EDITORIAL
              </span>
              <h4 className="font-serif text-sm sm:text-base font-light text-[#1A1A1A] leading-snug group-hover:text-[#D9A8A0] transition-colors">
                <Link href={`/blog/${art.slug}`}>{art.title}</Link>
              </h4>
              <p className="text-xs text-[#6F6F6F] font-light leading-relaxed line-clamp-2">
                {art.excerpt}
              </p>
            </div>
            <div className="pt-2 border-t border-[#ECE7E3]/60 flex items-center justify-between text-[11px]">
              <span className="text-gray-400">زمان مطالعه: ۵ دقیقه</span>
              <Link
                href={`/blog/${art.slug}`}
                className="text-[#1A1A1A] group-hover:text-[#D9A8A0] font-semibold transition-colors flex items-center gap-1"
              >
                <span>مطالعه راهنما</span>
                <ArrowLeft size={12} aria-hidden="true" />
              </Link>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
