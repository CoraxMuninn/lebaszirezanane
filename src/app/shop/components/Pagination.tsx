"use client";

import { useMemo } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useShop } from "../ShopContext";
import { formatCount } from "@/lib/formatPrice";

/** How many numbered links to show around the current page. */
const WINDOW = 1;

/**
 * Builds a windowed page list: first, last, the pages around the current one,
 * and `"…"` gaps. Previously every page rendered a button, so a catalogue of
 * 300 products produced 50 buttons that overflowed the row on mobile.
 */
function buildPageList(current: number, total: number): (number | "gap-start" | "gap-end")[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);

  const pages = new Set<number>([1, total]);
  for (let p = current - WINDOW; p <= current + WINDOW; p += 1) {
    if (p >= 1 && p <= total) pages.add(p);
  }

  const sorted = [...pages].sort((a, b) => a - b);
  const out: (number | "gap-start" | "gap-end")[] = [];
  sorted.forEach((page, index) => {
    const prev = sorted[index - 1];
    if (prev !== undefined && page - prev > 1) {
      out.push(page < current ? "gap-start" : "gap-end");
    }
    out.push(page);
  });
  return out;
}

export default function Pagination() {
  const { products, totalPages, page, buildQueryUrl } = useShop();
  const pageList = useMemo(() => buildPageList(page, totalPages), [page, totalPages]);

  if (products.length === 0 || totalPages <= 1) {
    return null;
  }

  const hasPrev = page > 1;
  const hasNext = page < totalPages;

  return (
    <nav
      className="flex flex-wrap items-center justify-center gap-2 border-t border-[#ECE7E3]/40 pt-6 sm:gap-3"
      aria-label="صفحه‌بندی محصولات"
    >
      {/* Prev */}
      {hasPrev ? (
        <Link
          href={buildQueryUrl({ page: page - 1 })}
          rel="prev"
          className="sharp-corners flex min-h-11 items-center gap-1.5 border border-[#ECE7E3] bg-white px-4 text-xs font-semibold text-[#1A1A1A] transition-colors hover:bg-[#FAF8F6] hover:text-[#D9A8A0]"
        >
          <ChevronRight size={14} aria-hidden="true" />
          صفحه قبل
        </Link>
      ) : (
        <span
          aria-disabled="true"
          className="sharp-corners flex min-h-11 cursor-not-allowed items-center gap-1.5 border border-[#ECE7E3] bg-gray-50/50 px-4 text-xs font-semibold text-gray-300"
        >
          <ChevronRight size={14} aria-hidden="true" />
          صفحه قبل
        </span>
      )}

      {/* Page numbers (windowed) */}
      <div className="flex flex-wrap items-center justify-center gap-1.5">
        {pageList.map((entry) =>
          typeof entry === "number" ? (
            <Link
              key={entry}
              href={buildQueryUrl({ page: entry })}
              aria-label={`صفحه ${formatCount(entry)}`}
              aria-current={page === entry ? "page" : undefined}
              className={`sharp-corners flex size-11 items-center justify-center border text-xs font-bold transition-colors ${
                page === entry
                  ? "border-transparent bg-[#1A1A1A] text-white"
                  : "border-[#ECE7E3] bg-white text-[#1A1A1A] hover:bg-[#FAF8F6] hover:text-[#D9A8A0]"
              }`}
            >
              {formatCount(entry)}
            </Link>
          ) : (
            <span
              key={entry}
              aria-hidden="true"
              className="flex size-11 items-center justify-center text-xs text-gray-400"
            >
              …
            </span>
          ),
        )}
      </div>

      {/* Next */}
      {hasNext ? (
        <Link
          href={buildQueryUrl({ page: page + 1 })}
          rel="next"
          className="sharp-corners flex min-h-11 items-center gap-1.5 border border-[#ECE7E3] bg-white px-4 text-xs font-semibold text-[#1A1A1A] transition-colors hover:bg-[#FAF8F6] hover:text-[#D9A8A0]"
        >
          صفحه بعد
          <ChevronLeft size={14} aria-hidden="true" />
        </Link>
      ) : (
        <span
          aria-disabled="true"
          className="sharp-corners flex min-h-11 cursor-not-allowed items-center gap-1.5 border border-[#ECE7E3] bg-gray-50/50 px-4 text-xs font-semibold text-gray-300"
        >
          صفحه بعد
          <ChevronLeft size={14} aria-hidden="true" />
        </span>
      )}
    </nav>
  );
}
