import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { parseWishlistIds, wishlistIdSchema } from "@/lib/wishlist";
import { recordServerEvent } from "@/lib/observability";

export async function POST(request: Request) {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = (await request.json().catch(() => null)) as { productId?: unknown } | null;
  const parsedId = wishlistIdSchema.safeParse(body?.productId);
  if (!parsedId.success) {
    return NextResponse.json({ error: "شناسه محصول معتبر نیست" }, { status: 400 });
  }
  const productId = parsedId.data;

  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { wishlistIds: true },
    });
    if (!user) return NextResponse.json({ error: "کاربر یافت نشد" }, { status: 404 });

    let wishlistIds = parseWishlistIds(user.wishlistIds);
    if (wishlistIds.includes(productId)) {
      wishlistIds = wishlistIds.filter((id) => id !== productId);
    } else {
      const productExists = await prisma.product.count({
        where: { id: productId, published: true },
      });
      if (productExists === 0) {
        return NextResponse.json({ error: "محصول قابل نمایش نیست" }, { status: 404 });
      }
      wishlistIds = [...wishlistIds, productId].slice(0, 100);
    }

    await prisma.user.update({
      where: { id: userId },
      data: { wishlistIds: JSON.stringify(wishlistIds) },
    });
    return NextResponse.json({ success: true, wishlistIds });
  } catch (error) {
    recordServerEvent("error", "wishlist.toggle_failed", { userId }, error);
    return NextResponse.json({ error: "به‌روزرسانی علاقه‌مندی‌ها ناموفق بود." }, { status: 500 });
  }
}
