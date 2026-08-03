"use client";

import React, { useMemo, useState } from "react";
import { Check, X, Trash2, MessageSquare, Star } from "lucide-react";
import { useAdmin } from "../AdminContext";
import AdminEmptyState from "./shared/AdminEmptyState";
import AdminSectionHeader from "./shared/AdminSectionHeader";
import { Input } from "@/components/ui/input";
import { formatCount } from "@/lib/formatPrice";
import { formatIranDate } from "@/lib/formatDate";

const STATUS_PRESENTATION: Record<string, { label: string; className: string }> = {
  Pending: { label: "در انتظار بررسی", className: "bg-amber-50 text-amber-700" },
  Approved: { label: "تایید شده", className: "bg-green-50 text-green-700" },
  Rejected: { label: "رد شده", className: "bg-red-50 text-red-700" },
};

/** TAB 7 — Reviews / comments moderation. */
export default function ReviewsTab() {
  const { reviews, handleUpdateReviewStatus, handleDeleteReview, activeReviewReply, setActiveReviewReply } = useAdmin();
  const [statusFilter, setStatusFilter] = useState("");

  const counts = useMemo(
    () => ({
      all: reviews.length,
      Pending: reviews.filter((review) => review.moderationStatus === "Pending").length,
      Approved: reviews.filter((review) => review.moderationStatus === "Approved").length,
      Rejected: reviews.filter((review) => review.moderationStatus === "Rejected").length,
    }),
    [reviews],
  );

  const visibleReviews = useMemo(
    () => (statusFilter ? reviews.filter((review) => review.moderationStatus === statusFilter) : reviews),
    [reviews, statusFilter],
  );

  const filters: Array<{ id: string; label: string; count: number }> = [
    { id: "", label: "همه", count: counts.all },
    { id: "Pending", label: "در انتظار بررسی", count: counts.Pending },
    { id: "Approved", label: "تایید شده", count: counts.Approved },
    { id: "Rejected", label: "رد شده", count: counts.Rejected },
  ];

  return (
    <div className="space-y-5">
      <AdminSectionHeader
        title="مدیریت دیدگاه‌ها و پاسخ‌های خریداران"
        description={
          counts.Pending > 0
            ? `${formatCount(counts.Pending)} دیدگاه منتظر بررسی شماست`
            : "همه دیدگاه‌ها بررسی شده‌اند"
        }
      />

      {reviews.length > 0 && (
        <div className="scrollbar-none flex gap-2 overflow-x-auto" role="group" aria-label="فیلتر وضعیت دیدگاه‌ها">
          {filters.map((filter) => {
            const active = statusFilter === filter.id;
            return (
              <button
                key={filter.id || "all"}
                type="button"
                onClick={() => setStatusFilter(filter.id)}
                aria-pressed={active}
                className={`inline-flex min-h-9 shrink-0 items-center gap-1.5 border px-3 text-[11px] font-semibold transition-colors ${
                  active
                    ? "border-[#D9A8A0] bg-[#FAF8F6] text-[#B97970]"
                    : "border-[#ECE7E3] bg-white text-[#6F6F6F] hover:border-[#D9A8A0] hover:text-[#1A1A1A]"
                }`}
              >
                {filter.label}
                <span className="font-mono text-[10px] text-gray-400">{formatCount(filter.count)}</span>
              </button>
            );
          })}
        </div>
      )}

      {reviews.length === 0 ? (
        <AdminEmptyState
          title="هیچ دیدگاهی ثبت نشده است"
          description="به محض ثبت اولین نظر توسط خریداران، اینجا برای بررسی نمایش داده می‌شود."
          icon={<MessageSquare size={18} />}
        />
      ) : visibleReviews.length === 0 ? (
        <AdminEmptyState title="دیدگاهی با این وضعیت وجود ندارد" />
      ) : (
        <ul className="space-y-4">
          {visibleReviews.map((rev) => {
            const status = STATUS_PRESENTATION[rev.moderationStatus] ?? {
              label: rev.moderationStatus,
              className: "bg-gray-50 text-gray-500",
            };
            const isReplying = activeReviewReply?.id === rev.id;
            return (
              <li
                key={rev.id}
                className="sharp-corners space-y-3 border border-[#ECE7E3] bg-white p-4 text-xs font-light shadow-sm transition-colors hover:border-[#E3D8D4]"
              >
                <div className="flex flex-col gap-2 border-b border-[#F3EFEC] pb-2 lg:flex-row lg:items-center lg:justify-between">
                  <div className="flex min-w-0 flex-wrap items-center gap-2">
                    <strong className="text-sm font-semibold text-[#1A1A1A]">{rev.user?.name || rev.user?.phone}</strong>
                    <span className="flex items-center gap-0.5 text-yellow-500" aria-label={`امتیاز ${rev.rating} از ۵`}>
                      <Star size={12} fill="currentColor" aria-hidden="true" />
                      <span className="font-mono">{rev.rating}</span>
                    </span>
                    <span className={`sharp-corners px-2 py-0.5 text-[10px] font-semibold ${status.className}`}>{status.label}</span>
                    <span className="truncate text-gray-400">محصول: {rev.product?.title}</span>
                    <time className="text-[10px] text-gray-300" dateTime={String(rev.createdAt)}>
                      {formatIranDate(rev.createdAt)}
                    </time>
                  </div>
                  <div className="flex shrink-0 flex-wrap gap-1">
                    {rev.moderationStatus !== "Approved" && (
                      <button
                        type="button"
                        onClick={() => handleUpdateReviewStatus(rev.id, "Approved", rev.reply || "")}
                        className="inline-flex min-h-9 items-center gap-1 border border-transparent px-2 font-semibold text-green-600 transition-colors hover:border-green-100 hover:bg-green-50"
                      >
                        <Check size={12} aria-hidden="true" />
                        تایید دیدگاه
                      </button>
                    )}
                    {rev.moderationStatus !== "Rejected" && (
                      <button
                        type="button"
                        onClick={() => handleUpdateReviewStatus(rev.id, "Rejected", rev.reply || "")}
                        className="inline-flex min-h-9 items-center gap-1 border border-transparent px-2 font-semibold text-red-500 transition-colors hover:border-red-100 hover:bg-red-50"
                      >
                        <X size={12} aria-hidden="true" />
                        رد دیدگاه
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleDeleteReview(rev.id)}
                      aria-label="حذف دیدگاه"
                      className="inline-flex min-h-9 items-center gap-1 border border-transparent px-2 font-semibold text-gray-400 transition-colors hover:border-red-100 hover:bg-red-50 hover:text-red-500"
                    >
                      <Trash2 size={12} aria-hidden="true" />
                      حذف
                    </button>
                  </div>
                </div>

                <p className="leading-relaxed text-[#6F6F6F]">« {rev.comment} »</p>

                {/* Management Reply section */}
                {isReplying ? (
                  <div className="mt-2 flex flex-col gap-2 sm:flex-row sm:items-center">
                    <label className="flex-grow">
                      <span className="sr-only">متن پاسخ مدیریت</span>
                      <Input
                        type="text"
                        autoFocus
                        placeholder="پاسخ مدیریت به دیدگاه..."
                        value={activeReviewReply?.text || ""}
                        onChange={(e) => setActiveReviewReply({ id: rev.id, text: e.target.value })} />
                    </label>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        disabled={!activeReviewReply?.text?.trim()}
                        onClick={() =>
                          handleUpdateReviewStatus(rev.id, rev.moderationStatus === "Pending" ? "Approved" : rev.moderationStatus, activeReviewReply?.text || "")
                        }
                        className="sharp-corners min-h-11 bg-[#1A1A1A] px-4 text-xs text-white transition-colors hover:bg-[#D9A8A0] disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        ثبت پاسخ
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveReviewReply(null)}
                        className="sharp-corners min-h-11 border border-[#ECE7E3] px-4 text-xs text-gray-500 transition-colors hover:bg-gray-50"
                      >
                        انصراف
                      </button>
                    </div>
                  </div>
                ) : rev.reply ? (
                  <div className="mt-2 space-y-1 border-r-2 border-[#D9A8A0] bg-[#FAF8F6] p-3">
                    <div className="flex items-center justify-between gap-2">
                      <strong className="block font-semibold text-black">پاسخ مدیریت:</strong>
                      <button
                        type="button"
                        onClick={() => setActiveReviewReply({ id: rev.id, text: rev.reply || "" })}
                        className="text-[10px] font-semibold text-[#B97970] transition-colors hover:underline"
                      >
                        ویرایش پاسخ
                      </button>
                    </div>
                    <p className="leading-normal text-gray-600">{rev.reply}</p>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setActiveReviewReply({ id: rev.id, text: "" })}
                    className="mt-2 inline-flex min-h-9 items-center text-xs font-semibold text-[#B97970] transition-colors hover:underline"
                  >
                    + درج پاسخ ادمین به خریدار
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
