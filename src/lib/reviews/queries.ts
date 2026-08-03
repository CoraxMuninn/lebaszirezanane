import "server-only";

import { prisma } from "@/lib/prisma";
import type { PublicReview, ReviewSummary } from "./types";

/** Only "Approved" reviews are shown publicly on the storefront. */
const APPROVED = "Approved";

type ReviewWithUser = {
  id: string;
  productId: string;
  userId: string;
  rating: number;
  title: string | null;
  comment: string;
  verifiedPurchase: boolean;
  createdAt: Date;
  user: { name: string | null; phone: string | null } | null;
};

/** Build the initial (display) letters for a reviewer's avatar. */
function getInitials(name?: string | null, phone?: string | null): string {
  const trimmed = name?.trim();
  if (trimmed) return trimmed.charAt(0);
  if (phone && phone.length >= 2) return phone.slice(-2);
  return "؟";
}

/** Map a raw Prisma review row into the client-safe `PublicReview` shape. */
export function mapReviewToPublic(review: ReviewWithUser): PublicReview {
  const userName = review.user?.name?.trim() || "خریدار ناشناس";
  return {
    id: review.id,
    productId: review.productId,
    userId: review.userId,
    userName,
    userInitials: getInitials(userName, review.user?.phone ?? null),
    rating: review.rating,
    title: review.title,
    comment: review.comment,
    verifiedPurchase: review.verifiedPurchase,
    createdAt:
      review.createdAt instanceof Date
        ? review.createdAt.toISOString()
        : String(review.createdAt),
  };
}

function approvedWhere(productId: string) {
  return { productId, moderationStatus: APPROVED } as const;
}

/** Fetch all approved reviews for a product, newest first (single joined query). */
export async function getProductReviews(
  productId: string,
): Promise<PublicReview[]> {
  const rows = await prisma.review.findMany({
    where: approvedWhere(productId),
    orderBy: { createdAt: "desc" },
    include: { user: { select: { name: true, phone: true } } },
  });
  return rows.map((row) =>
    mapReviewToPublic(row as unknown as ReviewWithUser),
  );
}

/**
 * Aggregate review statistics for a product in two parallel queries
 * (group-by for the per-star distribution + aggregate for average/total).
 */
export async function getReviewSummary(
  productId: string,
): Promise<ReviewSummary> {
  const where = approvedWhere(productId);

  const [grouped, aggregate, verifiedCount] = await Promise.all([
    prisma.review.groupBy({
      by: ["rating"],
      where,
      _count: { _all: true },
    }),
    prisma.review.aggregate({
      where,
      _count: true,
      _avg: { rating: true },
    }),
    prisma.review.count({
      where: { ...where, verifiedPurchase: true },
    }),
  ]);

  const distribution: Record<number, number> = {
    1: 0,
    2: 0,
    3: 0,
    4: 0,
    5: 0,
  };
  for (const group of grouped) {
    const rating = Math.min(5, Math.max(1, Math.round(group.rating)));
    distribution[rating] = (distribution[rating] ?? 0) + group._count._all;
  }

  const total = aggregate._count;
  const averageRating =
    total === 0 ? 0 : Math.round((aggregate._avg.rating ?? 0) * 10) / 10;

  return {
    averageRating,
    totalReviews: total,
    distribution,
    verifiedCount,
  };
}

/** Fetch reviews + summary for a product in parallel (used by the page). */
export async function getProductReviewData(
  productId: string,
): Promise<{ reviews: PublicReview[]; summary: ReviewSummary }> {
  const [reviews, summary] = await Promise.all([
    getProductReviews(productId),
    getReviewSummary(productId),
  ]);
  return { reviews, summary };
}
