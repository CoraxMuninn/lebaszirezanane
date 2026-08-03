/* eslint-disable @typescript-eslint/no-unused-vars */
import { Product } from "@/generated/prisma/client";
import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { guestWishlistPayloadSchema, parseWishlistIds } from "@/lib/wishlist";
import { recordServerEvent } from "@/lib/observability";

export async function POST(request: Request) {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = (await request.json().catch(() => null)) as { guestWishlistIds?: unknown } | null;
  const guestIds = guestWishlistPayloadSchema.safeParse(body?.guestWishlistIds);
  if (!guestIds.success) {
    return NextResponse.json({ error: "لیست علاقه‌مندی‌های مهمان نامعتبر است" }, { status: 400 });
  }

  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { wishlistIds: true },
    });
    if (!user) return NextResponse.json({ error: "کاربر یافت نشد" }, { status: 404 });

    const accountIds = parseWishlistIds(user.wishlistIds);
    const guestOnlyIds = parseWishlistIds(guestIds.data);
    const accountSet = new Set(accountIds);
    const candidates = [...new Set([...accountIds, ...guestOnlyIds])].slice(0, 100);
    const published = candidates.length > 0
      ? await prisma.product.findMany({
          where: { id: { in: candidates }, published: true },
          select: { id: true },
        })
      : [];
    const publishedSet = new Set(published.map((product: { id: string }) => product.id));
    const merged = candidates.filter((id) => publishedSet.has(id));

    await prisma.user.update({
      where: { id: userId },
      data: { wishlistIds: JSON.stringify(merged) },
    });
    // Report whether a guest favourite genuinely joined the account list, so
    // the UI only notifies when something was actually carried over.
    const mergedFromGuest = merged.some((id) => !accountSet.has(id) && guestOnlyIds.includes(id));

    return NextResponse.json({ success: true, wishlistIds: merged, merged: mergedFromGuest });
  } catch (error) {
    recordServerEvent("error", "wishlist.sync_failed", { userId }, error);
    return NextResponse.json({ error: "همگام‌سازی علاقه‌مندی‌ها ناموفق بود." }, { status: 500 });
  }
}
