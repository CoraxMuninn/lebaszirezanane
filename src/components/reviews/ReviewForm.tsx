"use client";

import React, { useState } from "react";
import { Loader2 } from "lucide-react";
import StarRating from "./StarRating";
import { reviewInputSchema, toFieldErrors } from "@/lib/reviews/validation";
import type {
  PublicReview,
  ReviewActionResult,
  ReviewInput,
} from "@/lib/reviews/types";
import { formatCount } from "@/lib/formatPrice";

const COMMENT_MAX = 1000;
const TITLE_MAX = 120;

interface ReviewFormProps {
  mode: "create" | "edit";
  initial?: PublicReview | null;
  submitting: boolean;
  onSubmit: (data: ReviewInput) => Promise<ReviewActionResult>;
  onCancel: () => void;
}

type FieldErrors = Partial<Record<"rating" | "title" | "comment", string>>;

export default function ReviewForm({
  mode,
  initial,
  submitting,
  onSubmit,
  onCancel,
}: ReviewFormProps) {
  const [rating, setRating] = useState<number>(initial?.rating ?? 5);
  const [title, setTitle] = useState<string>(initial?.title ?? "");
  const [comment, setComment] = useState<string>(initial?.comment ?? "");
  const [errors, setErrors] = useState<FieldErrors>({});

  const commentOverLimit = comment.length > COMMENT_MAX;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Client-side validation (instant feedback, no round-trip).
    const parsed = reviewInputSchema.safeParse({ rating, title, comment });
    if (!parsed.success) {
      setErrors(toFieldErrors(parsed.error));
      return;
    }

    setErrors({});
    const result = await onSubmit(parsed.data as ReviewInput);
    // Surface any server-side field errors (e.g. coercion edge cases).
    if (!result.ok && result.fieldErrors) {
      setErrors(result.fieldErrors);
    }
    // Success handling (state update, toast, closing) is owned by the parent.
  };

  const inputBase =
    "w-full bg-white text-right font-light";

  return (
    <form onSubmit={handleSubmit} className="space-y-5" noValidate>
      {/* Rating */}
      <div className="space-y-2">
        <label className="block text-xs font-semibold text-[#1A1A1A]">
          امتیاز شما
        </label>
        <div className="flex items-center gap-3">
          <StarRating
            value={rating}
            size={28}
            onChange={setRating}
            ariaLabel="انتخاب امتیاز محصول"
          />
          <span className="text-xs text-[#6F6F6F] font-light" dir="ltr">
            {formatCount(rating)} / ۵
          </span>
        </div>
        {errors.rating && (
          <p className="text-[11px] text-red-600">{errors.rating}</p>
        )}
      </div>

      {/* Title (optional) */}
      <div className="space-y-1.5">
        <label
          htmlFor="review-title"
          className="block text-xs font-semibold text-[#1A1A1A]"
        >
          عنوان نظر (اختیاری)
        </label>
        <input
          id="review-title"
          type="text"
          maxLength={TITLE_MAX}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="مثال: کیفیت ساخت عالی"
          className={`${inputBase} py-2.5 px-3 border-[#ECE7E3]`}
          disabled={submitting}
        />
        {errors.title && (
          <p className="text-[11px] text-red-600">{errors.title}</p>
        )}
      </div>

      {/* Comment */}
      <div className="space-y-1.5">
        <label
          htmlFor="review-comment"
          className="block text-xs font-semibold text-[#1A1A1A]"
        >
          متن نظر
        </label>
        <textarea
          id="review-comment"
          rows={4}
          maxLength={COMMENT_MAX}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="تجربه خود را از این محصول با دیگر خریداران به اشتراک بگذارید..."
          aria-describedby="review-comment-help"
          className={`${inputBase} py-2.5 px-3 border-[#ECE7E3] resize-none leading-relaxed`}
          disabled={submitting}
        />
        <div
          id="review-comment-help"
          className="flex items-center justify-between text-[11px]"
        >
          <span className={errors.comment ? "text-red-600" : "text-transparent"}>
            {errors.comment ?? "."}
          </span>
          <span
            className={`font-mono ${commentOverLimit ? "text-red-600" : "text-[#6F6F6F]"}`}
            dir="ltr"
          >
            {formatCount(comment.length)} /{" "}
            {formatCount(COMMENT_MAX)}
          </span>
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center justify-end gap-2 pt-1">
        <button
          type="button"
          onClick={onCancel}
          disabled={submitting}
          className="px-5 py-2.5 text-xs font-semibold text-[#6F6F6F] border border-[#ECE7E3] sharp-corners hover:text-[#1A1A1A] transition-colors cursor-pointer disabled:opacity-50"
        >
          انصراف
        </button>
        <button
          type="submit"
          disabled={submitting || commentOverLimit}
          className="inline-flex items-center justify-center gap-2 px-6 py-2.5 min-h-11 md:min-h-0 w-full sm:w-auto text-xs font-semibold bg-[#1A1A1A] text-white sharp-corners hover:bg-[#D9A8A0] transition-colors cursor-pointer disabled:bg-gray-300 sm:min-w-[120px] touch-press"
        >
          {submitting ? (
            <>
              <Loader2 size={15} className="animate-spin" /> در حال ارسال...
            </>
          ) : mode === "edit" ? (
            "ذخیره تغییرات"
          ) : (
            "ثبت نظر"
          )}
        </button>
      </div>
    </form>
  );
}
