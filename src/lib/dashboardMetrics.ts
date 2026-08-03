import type {
  DashboardCategoryInventory,
  DashboardLowStockProduct,
  DashboardMetrics,
  DashboardMonthlySale,
} from "@/lib/types";
import { INVENTORY_CONFIG } from "@/lib/inventoryConfig";
import { getCategoryInventoryColor, getStockLevel } from "@/lib/inventory";

export interface DashboardCategoryNode {
  id: string;
  name: string;
  slug: string;
  parentId: string | null;
  sortOrder: number;
}

export interface DashboardCategoryStockFact {
  categoryId: string;
  stock: number;
}

/**
 * Roll direct product-category stock up through the hierarchy and emit root
 * storefront categories only. Child and technical leaf labels never reach the
 * chart; Product.stock aggregates are passed in unchanged by the repository.
 */
export function aggregateRootCategoryInventory(
  stockFacts: readonly DashboardCategoryStockFact[],
  categories: readonly DashboardCategoryNode[],
): Array<Omit<DashboardCategoryInventory, "capacityPercentage" | "color">> {
  const categoryMap = new Map(categories.map((category) => [category.id, category]));
  const rootTotals = new Map<string, number>();

  for (const fact of stockFacts) {
    let category = categoryMap.get(fact.categoryId);
    const visited = new Set<string>();

    while (category?.parentId) {
      if (visited.has(category.id)) {
        category = undefined;
        break;
      }
      visited.add(category.id);
      category = categoryMap.get(category.parentId);
    }

    if (!category || category.parentId !== null || fact.stock <= 0) continue;
    rootTotals.set(category.id, (rootTotals.get(category.id) ?? 0) + fact.stock);
  }

  return categories
    .filter((category) => category.parentId === null && (rootTotals.get(category.id) ?? 0) > 0)
    .sort((left, right) =>
      left.sortOrder - right.sortOrder || left.name.localeCompare(right.name, "fa"),
    )
    .map((category) => ({
      categoryId: category.id,
      categoryName: category.name,
      categorySlug: category.slug,
      stock: rootTotals.get(category.id) ?? 0,
    }));
}

export interface DashboardAggregateInput {
  totalRevenue: number;
  totalOrders: number;
  totalProducts: number;
  totalUsers: number;
  currentInventory: number;
  lowStockProducts: ReadonlyArray<Omit<DashboardLowStockProduct, "stockLevel">>;
  inventoryByCategory: ReadonlyArray<
    Omit<DashboardCategoryInventory, "capacityPercentage" | "color">
  >;
  monthlyPaidOrders: ReadonlyArray<{
    createdAt: Date | string;
    totalAmount: number;
  }>;
  now?: Date;
}

// Sales-trend months are bucketed in Iran local time (Asia/Tehran) so a sale
// near a month boundary is attributed to the month it falls on for the
// store's audience — not the UTC month. The calendar stays Gregorian; only the
// timezone changes.
const IRAN_TZ = "Asia/Tehran";
const monthFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: IRAN_TZ,
  year: "numeric",
  month: "2-digit",
});
const monthLabelFormatter = new Intl.DateTimeFormat("fa-IR", {
  month: "short",
  timeZone: IRAN_TZ,
});

function monthKey(date: Date): string {
  return monthFormatter.format(date);
}

function createMonthlySales(
  orders: DashboardAggregateInput["monthlyPaidOrders"],
  now: Date,
): DashboardMonthlySale[] {
  const formatter = monthLabelFormatter;
  const monthCount = INVENTORY_CONFIG.salesTrendMonths;
  const months = Array.from({ length: monthCount }, (_, index) => {
    // Step back a month at a time from "now" using calendar math, then take the
    // Iran-timezone year-month of that instant.
    const date = new Date(now.getFullYear(), now.getMonth() - (monthCount - 1 - index), 1);
    return {
      key: monthKey(date),
      label: formatter.format(date),
      revenue: 0,
    };
  });
  const monthMap = new Map(months.map((month) => [month.key, month]));

  for (const order of orders) {
    const bucket = monthMap.get(monthKey(new Date(order.createdAt)));
    if (bucket) bucket.revenue += order.totalAmount;
  }

  return months;
}

/**
 * Single domain assembler for every dashboard inventory calculation. Database
 * repositories provide aggregate facts; clients and chart components receive
 * only presentation-ready values.
 */
export function createDashboardMetrics({
  totalRevenue,
  totalOrders,
  totalProducts,
  totalUsers,
  currentInventory,
  lowStockProducts,
  inventoryByCategory,
  monthlyPaidOrders,
  now = new Date(),
}: DashboardAggregateInput): DashboardMetrics {
  const warehouseCapacity = INVENTORY_CONFIG.warehouseCapacity;

  return {
    totalRevenue,
    totalOrders,
    totalProducts,
    totalUsers,
    warehouseCapacity,
    currentInventory,
    remainingCapacity: warehouseCapacity - currentInventory,
    usedCapacityPercentage: (currentInventory / warehouseCapacity) * 100,
    lowStockProducts: lowStockProducts.map((product) => ({
      ...product,
      stockLevel: getStockLevel(product.stock),
    })),
    inventoryByCategory: inventoryByCategory
      .filter((category) => category.stock > 0)
      .map((category) => ({
        ...category,
        capacityPercentage: (category.stock / warehouseCapacity) * 100,
        color: getCategoryInventoryColor(category.categorySlug || category.categoryId),
      })),
    monthlySales: createMonthlySales(monthlyPaidOrders, now),
    generatedAt: now.toISOString(),
  };
}
