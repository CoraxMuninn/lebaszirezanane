"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { MoveHorizontal } from "lucide-react";

interface AdminTableHeader {
  label: string;
  className?: string;
  /** Hides the label visually but keeps it for screen readers (e.g. actions column). */
  srOnly?: boolean;
}

/**
 * Reusable admin data table. Wraps the repeated `overflow-x-auto` +
 * `border-collapse` table markup used by every admin list (products, articles,
 * orders, discounts, users).
 *
 * Accessibility/UX additions: an optional `caption`, a sticky header so column
 * meaning survives long scrolls, `scope="col"` header cells, a
 * keyboard-reachable scroll region, and an explicit hint when columns extend
 * beyond the viewport (otherwise the last column silently looks cut off).
 */
export default function AdminTable({
  headers,
  children,
  className = "",
  caption,
  minWidthClassName = "min-w-[720px]",
}: {
  headers: AdminTableHeader[];
  children: React.ReactNode;
  className?: string;
  caption?: string;
  minWidthClassName?: string;
}) {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const [isScrollable, setIsScrollable] = useState(false);

  const measure = useCallback(() => {
    const node = scrollRef.current;
    if (!node) return;
    setIsScrollable(node.scrollWidth - node.clientWidth > 4);
  }, []);

  useEffect(() => {
    measure();
    const node = scrollRef.current;
    if (!node || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, [measure, children]);

  return (
    <div className={`space-y-1.5 ${className}`}>
      <div
        ref={scrollRef}
        className="overflow-x-auto border border-[#ECE7E3]"
        tabIndex={0}
        role="region"
        aria-label={caption ?? "جدول اطلاعات"}
      >
        <table className={`w-full border-collapse text-right text-xs ${minWidthClassName}`}>
          {caption && <caption className="sr-only">{caption}</caption>}
          <thead className="sticky top-0 z-10">
            <tr className="border-b border-[#ECE7E3] bg-[#FAF8F6] font-semibold text-[#1A1A1A]">
              {headers.map((h) => (
                <th key={h.label} scope="col" className={`whitespace-nowrap p-3 ${h.className || ""}`}>
                  <span className={h.srOnly ? "sr-only" : undefined}>{h.label}</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F3EFEC] font-light text-[#6F6F6F]">{children}</tbody>
        </table>
      </div>

      {isScrollable && (
        <p className="flex items-center justify-end gap-1 text-[9px] text-gray-400">
          <MoveHorizontal size={11} aria-hidden="true" />
          برای دیدن همه ستون‌ها جدول را افقی بکشید
        </p>
      )}
    </div>
  );
}
