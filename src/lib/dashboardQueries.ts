import "server-only";

import { prisma } from "@/lib/prisma";
import { getProductMainImage } from "@/lib/inventory";
import {
  aggregateRootCategoryInventory,
  createDashboardMetrics,
} from "@/lib/dashboardMetrics";
import { INVENTORY_CONFIG } from "@/lib/inventoryConfig";
import type { DashboardMetrics } from "@/lib/types";

/**
 * Optimized dashboard repository. It returns database facts to the single
 * dashboard domain assembler; no inventory formulas live in this query layer.
 */
export async function getDashboardMetrics(): Promise<DashboardMetrics> {
  const now = new Date();
  const firstMonth = new Date(
    Date.UTC(
      now.getUTCFullYear(),
      now.getUTCMonth() - (INVENTORY_CONFIG.salesTrendMonths - 1),
      1,
    ),
  );

  const [
    productSummary,
    lowStockProducts,
    categoryStock,
    categories,
    paidRevenue,
    totalOrders,
    totalUsers,
    monthlyPaidOrders,
  ] = await Promise.all([
    prisma.product.aggregate({
      _count: { _all: true },
      _sum: { stock: true },
    }),
    prisma.product.findMany({
      orderBy: [{ stock: "asc" }, { title: "asc" }],
      take: INVENTORY_CONFIG.lowStockProductLimit,
      select: {
        id: true,
        title: true,
        stock: true,
        variants: true,
        category: { select: { name: true } },
      },
    }),
    prisma.product.groupBy({
      by: ["categoryId"],
      _sum: { stock: true },
    }),
    prisma.category.findMany({
      select: { id: true, name: true, slug: true, parentId: true, sortOrder: true },
    }),
    prisma.order.aggregate({
      where: { paymentStatus: "Paid" },
      _sum: { totalAmount: true },
    }),
    prisma.order.count(),
    prisma.user.count(),
    prisma.order.findMany({
      where: {
        paymentStatus: "Paid",
        createdAt: { gte: firstMonth },
      },
      select: { createdAt: true, totalAmount: true },
      orderBy: { createdAt: "asc" },
    }),
  ]);

  const rootCategoryInventory = aggregateRootCategoryInventory(
    categoryStock.map((entry) => ({
      categoryId: entry.categoryId,
      stock: entry._sum.stock ?? 0,
    })),
    categories,
  );

  return createDashboardMetrics({
    totalRevenue: paidRevenue._sum.totalAmount ?? 0,
    totalOrders,
    totalProducts: productSummary._count._all,
    totalUsers,
    currentInventory: productSummary._sum.stock ?? 0,
    lowStockProducts: lowStockProducts.map((product) => ({
      id: product.id,
      title: product.title,
      categoryName: product.category.name,
      image: getProductMainImage(product.variants),
      stock: product.stock,
    })),
    inventoryByCategory: rootCategoryInventory,
    monthlyPaidOrders,
    now,
  });
}
