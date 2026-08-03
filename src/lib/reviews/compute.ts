import type { PublicReview, ReviewSummary } from "./types";

/**
 * Compute the review summary (average, total, per-star distribution, verified
 * count) from a list of reviews.
 *
 * This is a pure function shared by the client (for instant, optimistic UI
 * updates after a create/update/delete) and is intentionally identical in
 * behaviour to the server-side aggregation in `queries.ts`.
 */
export function computeSummary(reviews: PublicReview[]): ReviewSummary {
  const distribution: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  let sum = 0;
  let verifiedCount = 0;

  for (const review of reviews) {
    const rating = clampRating(review.rating);
    distribution[rating] += 1;
    sum += rating;
    if (review.verifiedPurchase) verifiedCount += 1;
  }

  const total = reviews.length;
  const averageRating = total === 0 ? 0 : Math.round((sum / total) * 10) / 10;

  return {
    averageRating,
    totalReviews: total,
    distribution,
    verifiedCount,
  };
}

/** Clamp a rating into the valid 1-5 integer range (defensive). */
export function clampRating(rating: number): 1 | 2 | 3 | 4 | 5 {
  const r = Math.round(Number(rating));
  if (Number.isNaN(r) || r < 1) return 1;
  if (r > 5) return 5;
  return r as 1 | 2 | 3 | 4 | 5;
}
