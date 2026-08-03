import React from "react";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import AccountClient from "./AccountClient";
import type { WishlistProduct } from "@/lib/types";
import { getLoginUrl } from "@/lib/authRedirect";
import { attachPromotionPricing } from "@/lib/promotions";
import { parseWishlistIds } from "@/lib/wishlist";

export const metadata = {
  title: "حساب کاربری من - Lebaszirzanane | کلوپ مشتریان",
  description: "داشبورد اختصاصی مدیریت سفارش‌ها، آدرس‌ها، لیست علاقه‌مندی‌ها و پروفایل کاربری.",
};

export default async function AccountPage() {
  const session = await auth();

  // Redirect to login if not authenticated
  const userId = session?.user?.id;
  if (!userId) {
    redirect(getLoginUrl("/account"));
  }

  // Fetch complete user profile data live from database
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      phone: true,
      name: true,
      role: true,
      addresses: true,
      wishlistIds: true,
      createdAt: true,
    },
  });

  if (!user) {
    redirect("/login");
  }

  // Fetch user orders with their respective line items
  const orders = await prisma.order.findMany({
    where: { userId },
    include: {
      items: {
        include: {
          product: {
            select: { slug: true },
          },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  // Fetch product wishlist details (resolve the string product IDs stored in JSON to full products!)
  let wishlistProducts: WishlistProduct[] = [];
  try {
    const parsedWishlistIds = parseWishlistIds(user.wishlistIds);
    if (parsedWishlistIds.length > 0) {
      const products = await prisma.product.findMany({
        where: { id: { in: parsedWishlistIds }, published: true },
        select: {
          id: true,
          title: true,
          slug: true,
          categoryId: true,
          basePrice: true,
          stock: true,
          variants: true,
          category: { select: { name: true, parent: { select: { name: true } } } },
        },
      });
      wishlistProducts = await attachPromotionPricing(products);
    }
  } catch (error) {
    console.error("Failed to parse or load wishlist products:", error);
  }

  return (
    <div className="max-w-7xl mx-auto px-4 pt-4 pb-16 sm:px-6 md:py-8 lg:py-10 lg:px-8" dir="rtl">
      <AccountClient
        user={JSON.parse(JSON.stringify(user))}
        orders={JSON.parse(JSON.stringify(orders))}
        wishlistProducts={JSON.parse(JSON.stringify(wishlistProducts))}
      />
    </div>
  );
}
