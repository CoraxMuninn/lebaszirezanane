import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { attachPromotionPricing } from "@/lib/promotions";
import { parseWishlistIds } from "@/lib/wishlist";

/**
 * GET /api/wishlist/products
 *
 * Returns the **authenticated user's own** wishlist products.
 *
 * Security model: the request body/query is never consulted. The wishlist is
 * derived exclusively from `session.user.id` → `User.wishlistIds`, so a caller
 * cannot widen the result set, inject arbitrary product IDs, or read another
 * account's wishlist by editing the URL. Ownership is therefore structural
 * rather than checked after the fact.
 *
 * Guests do not use this route — they resolve their locally stored IDs via the
 * public catalogue endpoint (`/api/products/by-ids`), which only ever exposes
 * published catalogue data.
 */
export async function GET() {
  try {
    // 1. Require a valid session. No session → no data, full stop.
    const session = await auth();
    const userId = session?.user?.id;
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // 2. The database is the source of truth for the wishlist contents.
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { wishlistIds: true },
    });

    if (!user) {
      return NextResponse.json({ error: "کاربر یافت نشد" }, { status: 404 });
    }

    const wishlistIds = parseWishlistIds(user.wishlistIds);

    // 3. Empty wishlist: skip the product query entirely.
    if (wishlistIds.length === 0) {
      return NextResponse.json({ products: [] });
    }

    // 4. Select only the fields the wishlist UI renders — never whole rows.
    const products = await prisma.product.findMany({
      where: {
        id: { in: wishlistIds },
        published: true,
      },
      select: {
        id: true,
        title: true,
        slug: true,
        basePrice: true,
        stock: true,
        categoryId: true,
        variants: true,
        category: { select: { name: true, parent: { select: { name: true } } } },
      },
    });

    const promotionAwareProducts = await attachPromotionPricing(products);

    // 5. Never cache a per-user response.
    return NextResponse.json(
      { products: promotionAwareProducts },
      { headers: { "Cache-Control": "private, no-store" } },
    );
  } catch (error) {
    console.error("Wishlist products fetch API error:", error);
    return NextResponse.json({ error: "Failed to fetch wishlist products" }, { status: 500 });
  }
}
