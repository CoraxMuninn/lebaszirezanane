/**
 * Shared, client-safe types for the Product Reviews & Ratings system.
 *
 * These types are intentionally free of any Prisma / server-only imports so they
 * can be safely imported by both Server Components / Server Actions and Client
 * Components without pulling server code into the client bundle.
 */

/** A review as exposed to the UI (no internal/PII fields beyond what is needed). */
export interface PublicReview {
  id: string;
  productId: string;
  userId: string;
  userName: string;
  userInitials: string;
  rating: number; // integer 1-5
  title: string | null;
  comment: string;
  verifiedPurchase: boolean;
  /** ISO-8601 string so it serializes cleanly across the Server/Client boundary. */
  createdAt: string;
}

/** Aggregate statistics for a product's reviews. */
export interface ReviewSummary {
  /** Average rating rounded to a single decimal (0 when there are no reviews). */
  averageRating: number;
  totalReviews: number;
  /** Count of reviews per star value, keyed by 1..5. */
  distribution: Record<number, number>;
  verifiedCount: number;
}

/** Structured result returned by the review Server Actions. */
export interface ReviewActionResult {
  ok: boolean;
  error?: string;
  /** Machine-readable code for client-specific handling (e.g. open edit on DUPLICATE). */
  code?: "UNAUTHENTICATED" | "FORBIDDEN" | "NOT_FOUND" | "DUPLICATE" | "VALIDATION";
  /** Present when ok === true (create/update) so the client can update state. */
  review?: PublicReview;
  /** Field-level validation errors (Persian messages). */
  fieldErrors?: Partial<Record<"rating" | "title" | "comment", string>>;
}

/** Input accepted by the create / update Server Actions. */
export interface ReviewInput {
  rating: number; // 1-5 integer
  title?: string | null;
  comment: string;
}
