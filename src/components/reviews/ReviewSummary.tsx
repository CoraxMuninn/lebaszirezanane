"use client";

import React from "react";
import { Star } from "lucide-react";
import StarRating from "./StarRating";
import type { ReviewSummary as ReviewSummaryType } from "@/lib/reviews/types";
import { formatToman, formatCount } from "@/lib/formatPrice";

const STARS = [5, 4, 3, 2, 1];

export default function ReviewSummary({
  summary,
}: {
  summary: ReviewSummaryType;
}) {
  const { averageRating, totalReviews, distribution, verifiedCount } = summary;
  const hasReviews = totalReviews > 0;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-[auto_1fr] gap-6 sm:gap-8 items-center bg-[#FAF8F6] border border-[#ECE7E3] sharp-corners p-4 sm:p-6">
      {/* Average block */}
      <div className="flex flex-col items-center justify-center text-center min-w-[150px]">
        <div
          className="text-5xl font-serif text-[#1A1A1A] leading-none"
          dir="ltr"
        >
          {hasReviews
            ? formatCount(averageRating, {
                minimumFractionDigits: 1,
                maximumFractionDigits: 1,
              })
            : "—"}
        </div>
        <div className="mt-2" dir="ltr">
          <StarRating
            value={averageRating}
            size={18}
            readOnly
            ariaLabel={`میانگین امتیاز ${averageRating} از ۵`}
          />
        </div>
        <div className="mt-2 text-xs text-[#6F6F6F] font-light">
          {formatToman(totalReviews)} نظر
        </div>
        {verifiedCount > 0 && (
          <div className="mt-1 text-[11px] text-[#2f7d4f] font-medium">
            {formatCount(verifiedCount)} خریدار تایید شده
          </div>
        )}
      </div>

      {/* Distribution bars */}
      <div className="space-y-2">
        {STARS.map((star) => {
          const count = distribution[star] ?? 0;
          const pct = hasReviews ? (count / totalReviews) * 100 : 0;
          return (
            <div
              key={star}
              className="flex items-center gap-3 text-xs"
            >
              <span
                className="flex items-center gap-1 w-12 text-[#6F6F6F] font-light shrink-0"
                dir="ltr"
              >
                {star}
                <Star size={12} className="text-[#D9A8A0]" fill="#D9A8A0" />
              </span>
              <div className="flex-1 h-2 bg-[#ECE7E3] sharp-corners overflow-hidden">
                <div
                  className="h-full bg-[#D9A8A0] transition-all duration-500"
                  style={{ width: `${pct}%` }}
                />
              </div>
              <span
                className="w-8 text-left text-[#6F6F6F] font-mono font-light shrink-0"
                dir="ltr"
              >
                {formatCount(count)}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
