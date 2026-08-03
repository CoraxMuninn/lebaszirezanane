import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { attachPromotionPricing } from "@/lib/promotions";

/**
 * GET /api/products/by-ids?ids=<id>,<id>,…
 *
 * Public catalogue lookup: resolves a list of product IDs into the summary
 * fields the storefront needs. It is **intentionally unauthenticated** and, by
 * design, returns nothing that `/shop` does not already display publicly.
 *
 * It exists so a *guest* can render the wishlist they have collected in
 * `localStorage`. Signed-in users never hit this route — their wishlist is
 * served by `/api/wishlist/products`, which ignores client input and reads the
 * list from the database.
 *
 * Because the caller supplies the IDs, this route deliberately exposes no
 * user-specific data whatsoever: it cannot reveal whose wishlist an ID belongs
 * to, only whether a published product exists.
 */

// Bounds the query so a caller cannot request an unbounded ID set.
const MAX_IDS = 100;
const productIdSchema = z.uuid();

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const idsString = searchParams.get("ids") || "";

    if (!idsString) {
      return NextResponse.json({ products: [] });
    }

    // De-duplicate and cap before touching the database.
    const idsArray = Array.from(
      new Set(
        idsString
          .split(",")
          .map((id) => id.trim())
          .filter((id) => productIdSchema.safeParse(id).success),
      ),
    ).slice(0, MAX_IDS);

    if (idsArray.length === 0) {
      return NextResponse.json({ products: [] });
    }

    // Only published products, and only the fields the wishlist UI renders.
    const products = await prisma.product.findMany({
      where: {
        id: { in: idsArray },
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
    return NextResponse.json(
      { products: promotionAwareProducts },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    console.error("Products by-ids fetch API error:", error);
    return NextResponse.json({ error: "Failed to fetch products" }, { status: 500 });
  }
}
