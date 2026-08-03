export const INVENTORY_CONFIG = Object.freeze({
  warehouseCapacity: 500,
  reservationMinutes: 30,
  dashboardRefreshIntervalMs: 15_000,
  lowStockProductLimit: 5,
  salesTrendMonths: 12,
  storefrontUrgencyMax: 3,
  stockThresholds: Object.freeze({
    criticalMax: 5,
    lowMax: 10,
    attentionMax: 20,
  }),
  lowStockBands: Object.freeze([20, 10, 5] as const),
  /** Stable, brand-aligned colors for known storefront root categories. */
  categoryColorBySlug: Object.freeze<Record<string, string>>({
    bras: "#B7798C",
    panties: "#C58F7B",
    "lingerie-sets": "#9A7485",
    sleepwear: "#7F7897",
    shapewear: "#9B8063",
    bodysuits: "#6F8C87",
  }),
  /** Deterministic fallback palette for future root categories. */
  categoryFallbackColors: Object.freeze([
    "#D0A39B",
    "#8C7180",
    "#B68A72",
    "#777F96",
    "#718A84",
    "#A58C6E",
    "#8D7699",
    "#C18B91",
  ]),
});

export const INVENTORY_STATUSES = Object.freeze({
  pending: "Pending",
  deducted: "Deducted",
  released: "Released",
  restored: "Restored",
});

export type InventoryStatus = (typeof INVENTORY_STATUSES)[keyof typeof INVENTORY_STATUSES];
export type StockLevel = "healthy" | "attention" | "low" | "critical";
