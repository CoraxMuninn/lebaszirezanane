import type { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import {
  countInventorySkus,
  getProductMainImage,
  getProductStockStatus,
  parseProductVariants,
  type ProductStockStatus,
} from "@/lib/inventory";
import type { AdminInventoryData } from "@/lib/types";
import { INVENTORY_CONFIG } from "@/lib/inventoryConfig";

export type InventorySort = "lowest" | "highest" | "recent";

export interface InventoryAdminFilters {
  categoryId?: string;
  status?: ProductStockStatus;
  search?: string;
  sort?: InventorySort;
  threshold?: 5 | 10 | 20;
}

type InventoryAdminDb = Pick<
  Prisma.TransactionClient,
  "category" | "product" | "inventoryLog"
>;

function descendantIds(
  categoryId: string,
  categories: readonly { id: string; parentId: string | null }[],
): string[] {
  const children = new Map<string, string[]>();
  for (const category of categories) {
    if (!category.parentId) continue;
    const current = children.get(category.parentId) ?? [];
    current.push(category.id);
    children.set(category.parentId, current);
  }

  const result: string[] = [];
  const queue = [categoryId];
  const visited = new Set<string>();
  while (queue.length > 0) {
    const id = queue.shift();
    if (!id || visited.has(id)) continue;
    visited.add(id);
    result.push(id);
    queue.push(...(children.get(id) ?? []));
  }
  return result;
}

function stockWhere(filters: InventoryAdminFilters): Prisma.IntFilter | number | undefined {
  if (filters.threshold) return { gt: 0, lt: filters.threshold };
  if (filters.status === "out") return 0;
  const lowStockMaximum = INVENTORY_CONFIG.stockThresholds.attentionMax;
  if (filters.status === "low") return { gt: 0, lte: lowStockMaximum };
  if (filters.status === "available") return { gt: lowStockMaximum };
  return undefined;
}

/** Batched inventory operations query consumed by the presentation-only tab. */
export async function getAdminInventoryData(
  filters: InventoryAdminFilters = {},
  db: InventoryAdminDb = prisma,
): Promise<AdminInventoryData> {
  const categories = await db.category.findMany({
    select: { id: true, parentId: true },
  });
  const categoryIds = filters.categoryId
    ? descendantIds(filters.categoryId, categories)
    : undefined;

  const stockFilter = stockWhere(filters);
  const where: Prisma.ProductWhereInput = {
    ...(categoryIds ? { categoryId: { in: categoryIds } } : {}),
    ...(filters.search?.trim()
      ? { title: { contains: filters.search.trim() } }
      : {}),
    ...(stockFilter !== undefined ? { stock: stockFilter } : {}),
  };
  const orderBy: Prisma.ProductOrderByWithRelationInput[] =
    filters.sort === "highest"
      ? [{ stock: "desc" }, { title: "asc" }]
      : filters.sort === "recent"
        ? [{ updatedAt: "desc" }, { title: "asc" }]
        : [{ stock: "asc" }, { title: "asc" }];

  const [products, stockRows, history] = await Promise.all([
    db.product.findMany({
      where,
      orderBy,
      select: {
        id: true,
        title: true,
        categoryId: true,
        stock: true,
        variants: true,
        updatedAt: true,
        category: { select: { name: true } },
      },
    }),
    db.product.findMany({ select: { stock: true } }),
    db.inventoryLog.findMany({
      take: 100,
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        productId: true,
        productTitleSnapshot: true,
        previousQuantity: true,
        newQuantity: true,
        reason: true,
        source: true,
        orderId: true,
        createdAt: true,
        actor: { select: { name: true, phone: true } },
      },
    }),
  ]);

  const [below20Threshold, below10Threshold, below5Threshold] = INVENTORY_CONFIG.lowStockBands;
  const summary = stockRows.reduce<AdminInventoryData["summary"]>(
    (result, product) => {
      const status = getProductStockStatus(product.stock);
      result.totalProducts += 1;
      if (status === "available") result.availableProducts += 1;
      if (status === "low") result.lowStockProducts += 1;
      if (status === "out") result.outOfStockProducts += 1;
      if (product.stock > 0 && product.stock < below20Threshold) result.below20 += 1;
      if (product.stock > 0 && product.stock < below10Threshold) result.below10 += 1;
      if (product.stock > 0 && product.stock < below5Threshold) result.below5 += 1;
      return result;
    },
    {
      totalProducts: 0,
      availableProducts: 0,
      lowStockProducts: 0,
      outOfStockProducts: 0,
      below20: 0,
      below10: 0,
      below5: 0,
    },
  );

  return {
    products: products.map((product) => {
      const variants = parseProductVariants(product.variants);
      const skuCounts = countInventorySkus(variants);
      return {
        id: product.id,
        title: product.title,
        categoryId: product.categoryId,
        categoryName: product.category.name,
        image: getProductMainImage(variants),
        stock: product.stock,
        availableSkuCount: skuCounts.available,
        totalSkuCount: skuCounts.total,
        stockStatus: getProductStockStatus(product.stock),
        updatedAt: product.updatedAt.toISOString(),
      };
    }),
    history: history.map((entry) => ({
      id: entry.id,
      productId: entry.productId,
      productTitle: entry.productTitleSnapshot,
      previousQuantity: entry.previousQuantity,
      newQuantity: entry.newQuantity,
      reason: entry.reason,
      source: entry.source,
      actorName: entry.actor?.name || entry.actor?.phone || "سیستم",
      orderId: entry.orderId,
      createdAt: entry.createdAt.toISOString(),
    })),
    summary,
  };
}
