"use server";

import { revalidatePath } from "next/cache";
import { Prisma } from "../../../generated/prisma/client";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { mapReviewToPublic } from "@/lib/reviews/queries";
import { reviewInputSchema, toFieldErrors } from "@/lib/reviews/validation";
import type {
  ReviewActionResult,
  ReviewInput,
} from "@/lib/reviews/types";

/* -------------------------------------------------------------------------- */
/*  Helpers                                                                    */
/* -------------------------------------------------------------------------- */

/** Re-render the product page so the server-rendered HTML reflects the change. */
async function revalidateProduct(productId: string): Promise<void> {
  const product = await prisma.product.findUnique({
    where: { id: productId },
    select: { slug: true },
  });
  if (product?.slug) {
    revalidatePath(`/product/${product.slug}`);
  }
}

/** Determines whether a user has a paid order containing the given product. */
async function isVerifiedPurchase(
  userId: string,
  productId: string,
): Promise<boolean> {
  const order = await prisma.order.findFirst({
    where: {
      userId,
      paymentStatus: "Paid",
      items: { some: { productId } },
    },
    select: { id: true },
  });
  return Boolean(order);
}

function unauthorized(): ReviewActionResult {
  return {
    ok: false,
    code: "UNAUTHENTICATED",
    error: "برای ثبت یا ویرایش نظر باید وارد حساب کاربری خود شوید.",
  };
}

/* -------------------------------------------------------------------------- */
/*  createReview                                                               */
/* -------------------------------------------------------------------------- */

export async function createReview(input: {
  productId?: unknown;
  rating?: unknown;
  title?: unknown;
  comment?: unknown;
}): Promise<ReviewActionResult> {
  const session = await auth();
  if (!session?.user?.id) return unauthorized();

  const productId = input.productId;
  if (typeof productId !== "string" || productId.length === 0) {
    return { ok: false, code: "NOT_FOUND", error: "محصول مورد نظر یافت نشد." };
  }

  const parsed = reviewInputSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      code: "VALIDATION",
      error: "اطلاعات وارد شده معتبر نیست.",
      fieldErrors: toFieldErrors(parsed.error),
    };
  }

  const data = parsed.data as ReviewInput;

  const product = await prisma.product.findUnique({
    where: { id: productId },
    select: { id: true },
  });
  if (!product) {
    return { ok: false, code: "NOT_FOUND", error: "محصول مورد نظر یافت نشد." };
  }

  // One review per user per product.
  const existing = await prisma.review.findFirst({
    where: { userId: session.user.id, productId },
    include: { user: { select: { name: true, phone: true } } },
  });
  if (existing) {
    return {
      ok: false,
      code: "DUPLICATE",
      error:
        "شما قبلاً برای این محصول نظر ثبت کرده‌اید. می‌توانید نظر خود را ویرایش کنید.",
      review: mapReviewToPublic({
        ...existing,
        user: existing.user ?? { name: null, phone: null },
      } as never),
    };
  }

  const verifiedPurchase = await isVerifiedPurchase(
    session.user.id,
    productId,
  );

  try {
    const created = await prisma.review.create({
      data: {
        userId: session.user.id,
        productId,
        rating: data.rating,
        title: data.title,
        comment: data.comment,
        verifiedPurchase,
        moderationStatus: "Approved",
      },
      include: { user: { select: { name: true, phone: true } } },
    });

    const review = mapReviewToPublic(created as never);
    await revalidateProduct(productId);
    return { ok: true, review };
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return {
        ok: false,
        code: "DUPLICATE",
        error: "شما قبلاً برای این محصول نظر ثبت کرده‌اید.",
      };
    }
    console.error("[createReview] unexpected error:", error);
    return {
      ok: false,
      error: "خطایی در ثبت نظر رخ داد. لطفاً دوباره تلاش کنید.",
    };
  }
}

/* -------------------------------------------------------------------------- */
/*  updateReview                                                               */
/* -------------------------------------------------------------------------- */

export async function updateReview(input: {
  reviewId?: unknown;
  rating?: unknown;
  title?: unknown;
  comment?: unknown;
}): Promise<ReviewActionResult> {
  const session = await auth();
  if (!session?.user?.id) return unauthorized();

  const reviewId = input.reviewId;
  if (typeof reviewId !== "string" || reviewId.length === 0) {
    return { ok: false, code: "NOT_FOUND", error: "شناسه نظر نامعتبر است." };
  }

  const parsed = reviewInputSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      code: "VALIDATION",
      error: "اطلاعات وارد شده معتبر نیست.",
      fieldErrors: toFieldErrors(parsed.error),
    };
  }

  const data = parsed.data as ReviewInput;

  const existing = await prisma.review.findUnique({
    where: { id: reviewId },
    include: { user: { select: { name: true, phone: true } } },
  });
  if (!existing) {
    return { ok: false, code: "NOT_FOUND", error: "نظر مورد نظر یافت نشد." };
  }
  // Only the owner may modify their review.
  if (existing.userId !== session.user.id) {
    return {
      ok: false,
      code: "FORBIDDEN",
      error: "شما فقط می‌توانید نظر خود را ویرایش کنید.",
    };
  }

  try {
    const updated = await prisma.review.update({
      where: { id: reviewId },
      data: {
        rating: data.rating,
        title: data.title,
        comment: data.comment,
      },
      include: { user: { select: { name: true, phone: true } } },
    });

    const review = mapReviewToPublic(updated as never);
    await revalidateProduct(updated.productId);
    return { ok: true, review };
  } catch (error) {
    console.error("[updateReview] unexpected error:", error);
    return {
      ok: false,
      error: "خطایی در ویرایش نظر رخ داد. لطفاً دوباره تلاش کنید.",
    };
  }
}

/* -------------------------------------------------------------------------- */
/*  deleteReview                                                               */
/* -------------------------------------------------------------------------- */

export async function deleteReview(
  reviewId: string | undefined,
): Promise<ReviewActionResult> {
  const session = await auth();
  if (!session?.user?.id) return unauthorized();

  if (typeof reviewId !== "string" || reviewId.length === 0) {
    return { ok: false, code: "NOT_FOUND", error: "شناسه نظر نامعتبر است." };
  }

  const existing = await prisma.review.findUnique({
    where: { id: reviewId },
    select: { id: true, userId: true, productId: true },
  });
  if (!existing) {
    return { ok: false, code: "NOT_FOUND", error: "نظر مورد نظر یافت نشد." };
  }
  if (existing.userId !== session.user.id) {
    return {
      ok: false,
      code: "FORBIDDEN",
      error: "شما فقط می‌توانید نظر خود را حذف کنید.",
    };
  }

  await prisma.review.delete({ where: { id: reviewId } });
  await revalidateProduct(existing.productId);
  return { ok: true };
}
