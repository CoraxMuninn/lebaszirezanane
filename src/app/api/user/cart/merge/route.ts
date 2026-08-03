/* eslint-disable @typescript-eslint/no-unused-vars */
import { Product } from "@/generated/prisma/client";
import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import {
  parsePersistedCart,
  persistedCartSchema,
  serializePersistedCart,
} from "@/lib/cart";
import { mergeCarts } from "@/lib/cartMerge";
import { recordServerEvent } from "@/lib/observability";

/**
 * Merges a guest cart into the authenticated user's cart.
 *
 * Mirrors `/api/user/wishlist/sync`: the merge happens **server-side** against
 * the account row, so the client can never overwrite account data with local
 * storage. The response is the authoritative merged cart.
 *
 * Security:
 *  - 401 without a session; the cart is always looked up by the session
 *    `userId`, never by anything the client sends, so guest data can only ever
 *    land in the caller's own account (no IDOR surface).
 *  - Guest lines are validated by `persistedCartSchema` and then checked
 *    against the database: unknown, unpublished or deleted products are
 *    dropped rather than trusted.
 *  - The whole write is a single `upsert`, so a failure leaves the existing
 *    account cart untouched (never a partial delete).
 */
export async function POST(request: Request) {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = (await request.json().catch(() => null)) as { guestItems?: unknown } | null;

  // A malformed guest payload must never destroy the account cart: fall back to
  // an empty guest list and simply return the untouched account cart.
  const parsedGuest = persistedCartSchema.safeParse(body?.guestItems ?? []);
  const guestItems = parsedGuest.success ? parsedGuest.data : [];

  try {
    const existing = await prisma.cart.findUnique({
      where: { userId },
      select: { items: true },
    });
    const accountItems = parsePersistedCart(existing?.items ?? "[]");

    // Nothing to merge — return the account cart as-is and touch nothing.
    if (guestItems.length === 0) {
      return NextResponse.json({
        success: true,
        items: accountItems,
        merged: false,
        mergedLines: 0,
      });
    }

    // Only merge guest lines whose product still exists and is published.
    const guestProductIds = [...new Set(guestItems.map((item) => item.productId))];
    const liveProducts = await prisma.product.findMany({
      where: { id: { in: guestProductIds }, published: true },
      select: { id: true },
    });
    const liveIds = new Set(liveProducts.map((product: { id: string }) => product.id));
    const safeGuestItems = guestItems.filter((item) => liveIds.has(item.productId));

    const mergedItems = mergeCarts(accountItems, safeGuestItems);

    // Report whether the account cart actually changed, so the UI only
    // notifies the customer when something was really carried over.
    const changed =
      mergedItems.length !== accountItems.length ||
      mergedItems.some((item, index) => {
        const previous = accountItems[index];
        return (
          !previous ||
          previous.productId !== item.productId ||
          previous.color !== item.color ||
          previous.size !== item.size ||
          previous.quantity !== item.quantity
        );
      });

    if (changed) {
      const serialized = serializePersistedCart(mergedItems);
      await prisma.cart.upsert({
        where: { userId },
        create: { userId, items: serialized },
        update: { items: serialized },
      });
    }

    return NextResponse.json({
      success: true,
      items: mergedItems,
      merged: changed,
      mergedLines: safeGuestItems.length,
    });
  } catch (error) {
    recordServerEvent("error", "cart.merge_failed", { userId }, error);
    // Explicitly do NOT modify anything on failure — the caller keeps its
    // guest data and can retry.
    return NextResponse.json({ error: "ادغام سبد خرید ناموفق بود." }, { status: 500 });
  }
}
