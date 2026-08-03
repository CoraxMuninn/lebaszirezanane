"use client";

import React from "react";
import { BadgeCheck, Pencil, Trash2 } from "lucide-react";
import StarRating from "./StarRating";
import type { PublicReview } from "@/lib/reviews/types";
import { formatIranDate } from "@/lib/formatDate";

interface ReviewCardProps {
  review: PublicReview;
  canModify: boolean;
  isDeleting?: boolean;
  onEdit: () => void;
  onDelete: () => void;
}

export default function ReviewCard({
  review,
  canModify,
  isDeleting,
  onEdit,
  onDelete,
}: ReviewCardProps) {
  return (
    <article
      className="p-5 border border-[#ECE7E3] sharp-corners bg-white fade-in"
      aria-label={`نظر ${review.userName}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div
            className="w-10 h-10 rounded-full bg-[#FAF8F6] border border-[#ECE7E3] flex items-center justify-center text-[#D9A8A0] font-serif text-lg shrink-0"
            aria-hidden="true"
          >
            {review.userInitials}
          </div>
          <div className="text-right">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-sm font-semibold text-[#1A1A1A]">
                {review.userName}
              </span>
              {review.verifiedPurchase && (
                <span
                  className="inline-flex items-center gap-1 text-[10px] text-[#2f7d4f] bg-[#eaf5ee] px-1.5 py-0.5 sharp-corners"
                  title="خریدار تایید شده"
                >
                  <BadgeCheck size={12} /> خریدار تایید شده
                </span>
              )}
            </div>
            <div className="text-[11px] text-[#6F6F6F] font-light mt-0.5" dir="ltr">
              {formatIranDate(review.createdAt)}
            </div>
          </div>
        </div>
        <div dir="ltr">
          <StarRating
            value={review.rating}
            size={14}
            readOnly
            ariaLabel={`امتیاز ${review.rating} از ۵`}
          />
        </div>
      </div>

      {review.title && (
        <h4 className="mt-3 text-sm font-semibold text-[#1A1A1A] text-right">
          {review.title}
        </h4>
      )}

      <p className="mt-1.5 text-xs sm:text-sm text-[#484848] font-light leading-relaxed text-right whitespace-pre-line">
        {review.comment}
      </p>

      {canModify && (
        <div className="mt-4 flex items-center justify-end gap-2 border-t border-[#ECE7E3]/60 pt-3">
          <button
            type="button"
            onClick={onEdit}
            className="inline-flex items-center gap-1 text-[11px] text-[#6F6F6F] hover:text-[#D9A8A0] transition-colors cursor-pointer"
            aria-label="ویرایش نظر"
          >
            <Pencil size={13} /> ویرایش
          </button>
          <button
            type="button"
            onClick={onDelete}
            disabled={isDeleting}
            className="inline-flex items-center gap-1 text-[11px] text-red-600 hover:text-red-700 transition-colors cursor-pointer disabled:opacity-50"
            aria-label="حذف نظر"
          >
            <Trash2 size={13} /> {isDeleting ? "در حال حذف..." : "حذف"}
          </button>
        </div>
      )}
    </article>
  );
}
