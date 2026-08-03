import {
  ORDER_STATUS_LABELS,
  PAYMENT_STATUS_LABELS,
  SHIPPING_STATUS_LABELS,
  normalizeOrderStatus,
  normalizePaymentStatus,
  getStatusTone,
  type ShippingStatus,
} from "@/lib/orderStatus";

interface StatusBadgeProps {
  type: "order" | "payment" | "shipping";
  value: string;
}

export default function StatusBadge({ type, value }: StatusBadgeProps) {
  const normalizedOrder = normalizeOrderStatus(value);
  const normalizedPayment = normalizePaymentStatus(value);
  const shipping = value as ShippingStatus;
  const label = type === "order" && normalizedOrder
    ? ORDER_STATUS_LABELS[normalizedOrder]
    : type === "payment" && normalizedPayment
      ? PAYMENT_STATUS_LABELS[normalizedPayment]
      : type === "shipping" && shipping in SHIPPING_STATUS_LABELS
        ? SHIPPING_STATUS_LABELS[shipping]
        : value;
  const className = getStatusTone(value);
  return <span className={`inline-flex px-2 py-1 text-[9px] font-semibold ${className}`}>{label}</span>;
}
