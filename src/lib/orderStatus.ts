export const ORDER_STATUSES = [
  "Pending",
  "Processing",
  "Shipped",
  "Delivered",
  "Cancelled",
] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const PAYMENT_STATUSES = [
  "Pending",
  "GatewayApproved",
  "GatewayRejected",
  "Paid",
  "Failed",
] as const;
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

export const SHIPPING_STATUSES = [
  "Pending",
  "Preparing",
  "Shipped",
  "Delivered",
  "Cancelled",
] as const;
export type ShippingStatus = (typeof SHIPPING_STATUSES)[number];

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  Pending: "در انتظار پرداخت",
  Processing: "در حال پردازش",
  Shipped: "ارسال شده",
  Delivered: "تحویل داده شده",
  Cancelled: "لغو شده",
};

export const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  Pending: "در انتظار پرداخت",
  GatewayApproved: "تایید اولیه درگاه",
  GatewayRejected: "رد شده در درگاه",
  Paid: "پرداخت موفق",
  Failed: "پرداخت ناموفق",
};

export const SHIPPING_STATUS_LABELS: Record<ShippingStatus, string> = {
  Pending: "در انتظار آماده‌سازی",
  Preparing: "در حال آماده‌سازی",
  Shipped: "تحویل پست",
  Delivered: "تحویل مشتری",
  Cancelled: "لغو ارسال",
};

const ORDER_TRANSITIONS: Record<OrderStatus, readonly OrderStatus[]> = {
  Pending: ["Pending", "Cancelled"],
  Processing: ["Processing", "Shipped", "Cancelled"],
  Shipped: ["Shipped", "Delivered", "Cancelled"],
  Delivered: ["Delivered"],
  Cancelled: ["Cancelled"],
};

export function normalizeOrderStatus(value: string): OrderStatus | null {
  const normalized = value === "Paid" ? "Processing" : value;
  return (ORDER_STATUSES as readonly string[]).includes(normalized)
    ? (normalized as OrderStatus)
    : null;
}

export function normalizePaymentStatus(value: string): PaymentStatus | null {
  return (PAYMENT_STATUSES as readonly string[]).includes(value)
    ? (value as PaymentStatus)
    : null;
}

export function canTransitionOrder(
  currentValue: string,
  nextValue: string,
  paymentStatus: string,
): { allowed: true; next: OrderStatus; shippingStatus: ShippingStatus } | { allowed: false; error: string } {
  const current = normalizeOrderStatus(currentValue);
  const next = normalizeOrderStatus(nextValue);
  if (!current || !next) return { allowed: false, error: "وضعیت سفارش معتبر نیست." };
  if (!ORDER_TRANSITIONS[current].includes(next)) {
    return { allowed: false, error: "تغییر سفارش به وضعیت انتخاب‌شده مجاز نیست." };
  }
  if (["Processing", "Shipped", "Delivered"].includes(next) && paymentStatus !== "Paid") {
    return { allowed: false, error: "سفارش پرداخت‌نشده قابل پردازش، ارسال یا تحویل نیست." };
  }

  const shippingStatus: ShippingStatus =
    next === "Processing" ? "Preparing"
      : next === "Shipped" ? "Shipped"
        : next === "Delivered" ? "Delivered"
          : next === "Cancelled" ? "Cancelled"
            : "Pending";
  return { allowed: true, next, shippingStatus };
}

export function getAllowedOrderTransitions(
  currentValue: string,
  paymentStatus: string,
): OrderStatus[] {
  const current = normalizeOrderStatus(currentValue);
  if (!current) return [];
  return ORDER_TRANSITIONS[current].filter((next) =>
    !["Processing", "Shipped", "Delivered"].includes(next) || paymentStatus === "Paid",
  );
}

/**
 * Shared badge tone for a status value, so the customer account and the admin
 * panel colour the exact same state identically. Single source of truth: both
 * `StatusBadge` (admin) and the account order list read this.
 */
export function getStatusTone(value: string): string {
  if (["Delivered", "Paid"].includes(value)) return "bg-green-50 text-green-700";
  if (["Cancelled", "Failed", "GatewayRejected"].includes(value)) return "bg-red-50 text-red-700";
  if (value === "Shipped") return "bg-blue-50 text-blue-700";
  if (["Processing", "Preparing"].includes(value)) return "bg-purple-50 text-purple-700";
  return "bg-amber-50 text-amber-700";
}
