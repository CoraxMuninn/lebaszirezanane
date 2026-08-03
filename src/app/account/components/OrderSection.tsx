"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ChevronDown, ShoppingBag } from "lucide-react";
import { useAccount } from "../AccountContext";
import AccountCard from "./shared/AccountCard";
import AccountEmptyState from "./shared/AccountEmptyState";
import OrderTrackingPanel from "./OrderTrackingPanel";
import { formatToman, formatCount } from "@/lib/formatPrice";
import { formatIranDate } from "@/lib/formatDate";
import { ORDER_STATUS_LABELS, normalizeOrderStatus, getStatusTone } from "@/lib/orderStatus";

/**
 * Status label + tone come from the shared `@/lib/orderStatus` maps that the
 * admin panel's StatusBadge also uses, so a customer never sees a different
 * wording or colour than the operator looking at the same order.
 */
const orderStatusLabel = (status: string) => {
  const normalized = normalizeOrderStatus(status);
  return normalized ? ORDER_STATUS_LABELS[normalized] : status;
};

const getStatusBadge = (status: string) => (
  <span className={`sharp-corners px-2.5 py-1 text-[11px] font-semibold ${getStatusTone(status)}`}>
    {orderStatusLabel(status)}
  </span>
);

/** Orders tab: order history with line-items and invoice totals. */
export default function OrderSection() {
  const { orders } = useAccount();
  const [statusFilter, setStatusFilter] = useState("");
  // Long histories were an unbroken wall of invoices on mobile; each order now
  // collapses to a summary row and expands on demand (newest stays open).
  const [expandedId, setExpandedId] = useState<string | null>(orders[0]?.id ?? null);

  const availableStatuses = useMemo(
    () => Array.from(new Set(orders.map((order) => order.status))),
    [orders],
  );

  const visibleOrders = useMemo(
    () => (statusFilter ? orders.filter((order) => order.status === statusFilter) : orders),
    [orders, statusFilter],
  );

  return (
    <div className="space-y-3 min-[1025px]:space-y-4">
      <div className="flex flex-col gap-2.5 border-b border-[#ECE7E3] pb-2.5 sm:flex-row sm:items-center sm:justify-between min-[1025px]:gap-3 min-[1025px]:pb-3">
        <h2 className="text-sm font-bold text-[#1A1A1A]">تاریخچه سفارش‌های من</h2>
        {availableStatuses.length > 1 && (
          <label className="text-[11px]">
            <span className="sr-only">فیلتر وضعیت سفارش</span>
            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              className="sharp-corners w-full border bg-white sm:w-56" >
              <option value="">همه سفارش‌ها ({formatCount(orders.length)})</option>
              {availableStatuses.map((status) => (
                <option key={status} value={status}>
                  {orderStatusLabel(status)}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>

      {orders.length === 0 ? (
        <AccountEmptyState
          icon={<ShoppingBag size={36} className="mx-auto mb-3 text-gray-300" aria-hidden="true" />}
          message="شما هنوز هیچ سفارشی ثبت نکرده‌اید."
          description="پس از اولین خرید، فاکتور و وضعیت ارسال سفارش‌هایتان اینجا نمایش داده می‌شود."
          action={
            <Link
              href="/shop"
              className="sharp-corners inline-flex min-h-11 items-center bg-[#1A1A1A] px-6 text-xs font-semibold text-white transition-colors hover:bg-[#D9A8A0]"
            >
              مشاهده فروشگاه
            </Link>
          }
        />
      ) : visibleOrders.length === 0 ? (
        <AccountEmptyState
          icon={<ShoppingBag size={32} className="mx-auto mb-3 text-gray-300" aria-hidden="true" />}
          message="سفارشی با این وضعیت ندارید."
        />
      ) : (
        <ul className="space-y-3 min-[1025px]:space-y-4">
          {visibleOrders.map((order) => {
            const expanded = expandedId === order.id;
            const itemCount = order.items.reduce((sum, item) => sum + item.quantity, 0);
            return (
              <li key={order.id}>
                <AccountCard className="border border-[#ECE7E3] bg-white text-xs shadow-sm">
                  <button
                    type="button"
                    onClick={() => setExpandedId(expanded ? null : order.id)}
                    aria-expanded={expanded}
                    aria-controls={`order-details-${order.id}`}
                    className="flex w-full flex-wrap items-center justify-between gap-2.5 p-3.5 text-right transition-colors hover:bg-[#FAF8F6]/60 min-[1025px]:gap-3 min-[1025px]:p-5"
                  >
                    <div className="flex min-w-0 flex-wrap items-center gap-x-4 gap-y-1">
                      <span>
                        سفارش: <strong className="font-mono text-[#1A1A1A]">{order.id.slice(0, 8).toUpperCase()}</strong>
                      </span>
                      <span className="text-gray-400">
                        {formatIranDate(order.createdAt)} · {formatCount(itemCount)} قلم
                      </span>
                      <strong className="text-[#1A1A1A]">{formatToman(order.totalAmount)} تومان</strong>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      {getStatusBadge(order.status)}
                      <ChevronDown
                        size={15}
                        aria-hidden="true"
                        className={`text-gray-400 transition-transform ${expanded ? "rotate-180" : ""}`}
                      />
                    </div>
                  </button>

                  {expanded && (
                    <div id={`order-details-${order.id}`} className="space-y-3 border-t border-[#F3EFEC] p-3.5 min-[1025px]:space-y-4 min-[1025px]:p-5">
                      <ul className="divide-y divide-[#F3EFEC]">
                        {order.items.map((item, itemIdx) => (
                          <li key={itemIdx} className="flex flex-wrap items-center justify-between gap-2 py-2 min-[1025px]:py-2.5">
                            <div className="flex min-w-0 items-center gap-3">
                              <span className="size-1.5 shrink-0 rounded-full bg-[#D9A8A0]" aria-hidden="true" />
                              <div className="min-w-0">
                                <Link
                                  href={`/product/${item.product.slug}`}
                                  className="transition-colors hover:text-[#D9A8A0]"
                                >
                                  {item.productTitleSnapshot}
                                </Link>
                                <p className="mt-0.5 text-[11px] font-light text-gray-400">
                                  {item.color} / {item.size} × {formatCount(item.quantity)} عدد
                                </p>
                              </div>
                            </div>
                            <span className="shrink-0 font-semibold whitespace-nowrap">
                              {formatToman((item.unitPrice * item.quantity))} تومان
                            </span>
                          </li>
                        ))}
                      </ul>

                      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#F3EFEC] pt-3">
                        <div className="flex items-center gap-3">
                          <span className="text-[#6F6F6F]">کل پرداختی:</span>
                          <strong className="text-sm font-bold text-[#1A1A1A]">
                            {formatToman(order.totalAmount)} تومان
                          </strong>
                        </div>
                      </div>

                      {/* Shipment state + tracking. Renders the same status,
                          shippingStatus and trackingCode fields the admin order
                          dialog shows, via the shared labels/tones in
                          `@/lib/orderStatus` — no parallel order logic. */}
                      <OrderTrackingPanel
                        status={order.status}
                        shippingStatus={order.shippingStatus}
                        trackingCode={order.trackingCode}
                      />
                    </div>
                  )}
                </AccountCard>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
