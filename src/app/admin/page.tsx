import React from "react";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { isAtLeastAdmin } from "@/lib/rbac";
import { getLoginUrl } from "@/lib/authRedirect";
import AdminClient from "./AdminClient";
import { getDashboardMetrics } from "@/lib/dashboardQueries";

export const metadata = {
  title: "پنل مدیریت - Lebaszirzanane",
  description: "پنل جامع مدیریت محصولات، مقالات، سفارش‌ها، کوپن‌های تخفیف و نظرات کاربران.",
};

export default async function AdminDashboardPage() {
  const session = await auth();

  // Route security: block access for non-admins (enforced on the server).
  if (!session?.user?.id || !isAtLeastAdmin(session.user.role)) {
    redirect(getLoginUrl("/admin"));
  }

  const currentUserId = session.user.id;
  const currentRole = session.user.role;

  // Fetch all necessary data for administrative operations in parallel
  const [
    products,
    categories,
    articles,
    reviews,
    discountCodes,
    dashboardMetrics,
  ] = await Promise.all([
    prisma.product.findMany({
      include: { category: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.category.findMany({
      orderBy: { sortOrder: "asc" },
      include: { children: { orderBy: { sortOrder: "asc" } } },
    }),
    prisma.article.findMany({
      include: { category: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.review.findMany({
      include: {
        user: { select: { name: true, phone: true } },
        product: { select: { title: true, slug: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.discountCode.findMany({
      orderBy: { createdAt: "desc" },
    }),
    getDashboardMetrics(),
  ]);

  return (
    <div className="min-h-screen bg-gray-50/50 py-10" dir="rtl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <AdminClient
          products={JSON.parse(JSON.stringify(products))}
          categories={JSON.parse(JSON.stringify(categories))}
          articles={JSON.parse(JSON.stringify(articles))}
          reviews={JSON.parse(JSON.stringify(reviews))}
          discountCodes={JSON.parse(JSON.stringify(discountCodes))}
          dashboardMetrics={dashboardMetrics}
          currentUserId={currentUserId}
          currentRole={currentRole}
        />
      </div>
    </div>
  );
}
