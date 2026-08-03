"use client";

import React, { useCallback, useMemo, useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { MessageSquarePlus, Pencil, X, LogIn } from "lucide-react";
import { toast } from "sonner";
import { useConfirm } from "@/components/ui/ConfirmDialog";
import ReviewSummary from "./ReviewSummary";
import ReviewCard from "./ReviewCard";
import ReviewForm from "./ReviewForm";
import { computeSummary } from "@/lib/reviews/compute";
import { createReview, updateReview, deleteReview } from "@/app/product/[slug]/actions";
import type {
  PublicReview,
  ReviewSummary as ReviewSummaryType,
  ReviewActionResult,
  ReviewInput,
} from "@/lib/reviews/types";
import { formatToman } from "@/lib/formatPrice";

interface ProductReviewsProps {
  productId: string;
  initialReviews: PublicReview[];
  initialSummary: ReviewSummaryType;
  currentUserId: string | null;
  isAuthenticated: boolean;
  onReviewsChange?: (reviews: PublicReview[], summary: ReviewSummaryType) => void;
}

type FormMode = "closed" | "create" | "edit";

export default function ProductReviews({
  productId,
  initialReviews,
  initialSummary,
  currentUserId,
  isAuthenticated,
  onReviewsChange,
}: ProductReviewsProps) {
  const pathname = usePathname();
  const confirm = useConfirm();

  const [reviews, setReviews] = useState<PublicReview[]>(initialReviews);
  const [summary, setSummary] = useState<ReviewSummaryType>(initialSummary);
  const [formMode, setFormMode] = useState<FormMode>("closed");
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const userReview = useMemo(
    () =>
      currentUserId
        ? reviews.find((r) => r.userId === currentUserId) ?? null
        : null,
    [reviews, currentUserId],
  );

  // Holds the review currently being edited. Falls back to the user's approved
  // review (userReview). Seeded from a DUPLICATE result so the duplicate -> edit
  // flow works even when the existing review is not in the approved list
  // (e.g. moderated to Pending/Rejected by an admin).
  const [editReview, setEditReview] = useState<PublicReview | null>(null);
  const activeEditReview = editReview ?? userReview;

  const showToast = useCallback((type: "success" | "error", message: string) => {
    if (type === "error") toast.error(message);
    else toast.success(message);
  }, []);

  const recompute = useCallback((next: PublicReview[]) => {
    const nextSummary = computeSummary(next);
    setReviews(next);
    setSummary(nextSummary);
    onReviewsChange?.(next, nextSummary);
  }, [onReviewsChange]);

  const handleSubmit = useCallback(
    async (data: ReviewInput): Promise<ReviewActionResult> => {
      setSubmitting(true);
      try {
        const editing = formMode === "edit" && activeEditReview;
        const result = editing
          ? await updateReview({ reviewId: activeEditReview!.id, ...data })
          : await createReview({ productId, ...data });

        if (result.ok && result.review) {
          const next = editing
            ? reviews.map((r) =>
                r.id === result.review!.id ? result.review! : r,
              )
            : [
                result.review,
                ...reviews.filter((r) => r.userId !== result.review!.userId),
              ];
          recompute(next);
          setEditReview(null);
          setFormMode("closed");
          showToast(
            "success",
            editing
              ? "نظر شما با موفقیت ویرایش شد."
              : "نظر شما با موفقیت ثبت شد.",
          );
        } else if (result.code === "DUPLICATE" && result.review) {
          // The user already has a review — switch to editing it (even if it is
          // not in the approved list, e.g. moderated by an admin).
          setEditReview(result.review);
          setFormMode("edit");
          showToast("error", result.error ?? "شما قبلاً نظر ثبت کرده‌اید.");
        } else {
          showToast("error", result.error ?? "عملیات ناموفق بود.");
        }
        return result;
      } finally {
        setSubmitting(false);
      }
    },
    [formMode, activeEditReview, reviews, productId, recompute, showToast],
  );

  const closeForm = useCallback(() => {
    setEditReview(null);
    setFormMode("closed");
  }, []);

  const openEdit = useCallback(() => {
    setEditReview(null);
    setFormMode("edit");
  }, []);

  const handleDelete = useCallback(
    async (reviewId: string) => {
      await confirm({
        title: "حذف نظر",
        description: "آیا از حذف این نظر اطمینان دارید؟",
        confirmText: "حذف",
        cancelText: "انصراف",
        variant: "danger",
        onConfirm: async () => {
          setDeletingId(reviewId);
          try {
            const result = await deleteReview(reviewId);
            if (result.ok) {
              recompute(reviews.filter((r) => r.id !== reviewId));
              showToast("success", "نظر شما با موفقیت حذف شد.");
            } else {
              showToast("error", result.error ?? "حذف نظر ناموفق بود.");
            }
          } finally {
            setDeletingId(null);
          }
        },
      });
    },
    [confirm, reviews, recompute, showToast],
  );

  const loginHref = `/login?callbackUrl=${encodeURIComponent(pathname ?? "/")}`;
  const total = summary.totalReviews;

  return (
    <section
      className="space-y-5 lg:space-y-8 text-xs"
      dir="rtl"
      aria-label="نظرات و امتیازات محصول"
    >
      {/* Header + action button */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 lg:gap-4 border-b border-[#ECE7E3] pb-3 lg:pb-4">
        <div>
          <h3 className="text-lg lg:text-xl font-light text-[#1A1A1A] font-serif">
            نظرات و امتیازات مشتریان
          </h3>
          <p className="text-[11px] text-[#6F6F6F] font-light mt-1">
            {total > 0
              ? `${formatToman(total)} نظر ثبت شده`
              : "هنوز نظری ثبت نشده است."}
          </p>
        </div>

        <div>
          {!isAuthenticated ? (
            <Link
              href={loginHref}
              className="inline-flex items-center gap-2 bg-[#1A1A1A] text-white py-2.5 px-5 text-xs font-semibold hover:bg-[#D9A8A0] transition-colors sharp-corners cursor-pointer"
            >
              <LogIn size={15} /> ورود برای ثبت نظر
            </Link>
          ) : userReview ? (
            <button
              type="button"
              onClick={openEdit}
              className="inline-flex items-center gap-2 bg-[#D9A8A0] text-white py-2.5 px-5 text-xs font-semibold hover:bg-[#c3948b] transition-colors sharp-corners cursor-pointer"
            >
              <Pencil size={15} /> ویرایش نظر شما
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setFormMode("create")}
              className="inline-flex items-center gap-2 bg-[#1A1A1A] text-white py-2.5 px-5 text-xs font-semibold hover:bg-[#D9A8A0] transition-colors sharp-corners cursor-pointer"
            >
              <MessageSquarePlus size={15} /> ثبت نظر جدید
            </button>
          )}
        </div>
      </div>

      {/* Summary */}
      {total > 0 && <ReviewSummary summary={summary} />}

      {/* Form */}
      {isAuthenticated && formMode !== "closed" && (
        <div className="border border-[#ECE7E3] sharp-corners bg-[#FAF8F6] p-4 lg:p-6 relative">
          <button
            type="button"
            onClick={closeForm}
            aria-label="بستن فرم"
            className="absolute top-3 left-3 text-[#6F6F6F] hover:text-[#1A1A1A] transition-colors cursor-pointer"
          >
            <X size={18} />
          </button>
          <h4 className="text-sm font-semibold text-[#1A1A1A] mb-4">
            {formMode === "edit" ? "ویرایش نظر شما" : "ثبت نظر جدید"}
          </h4>
          <ReviewForm
            key={`${formMode}-${activeEditReview?.id ?? "new"}`}
            mode={formMode === "edit" ? "edit" : "create"}
            initial={activeEditReview}
            submitting={submitting}
            onSubmit={handleSubmit}
            onCancel={closeForm}
          />
        </div>
      )}

      {/* List (newest first) */}
      <div className="space-y-4">
        {reviews.length === 0 ? (
          <p className="text-xs text-gray-400 text-center py-8">
            اولین نفری باشید که برای این محصول نظر می‌نویسد.
          </p>
        ) : (
          reviews.map((review) => (
            <ReviewCard
              key={review.id}
              review={review}
              canModify={Boolean(currentUserId && review.userId === currentUserId)}
              isDeleting={deletingId === review.id}
              onEdit={openEdit}
              onDelete={() => handleDelete(review.id)}
            />
          ))
        )}
      </div>
    </section>
  );
}
