"use client";

import { useCallback, useEffect, useState } from "react";
import { Eye, Filter, RotateCcw, Search } from "lucide-react";
import { toast } from "sonner";
import type { AdminOrderDetail, PaginatedAdminOrders } from "@/lib/types";
import {
  ORDER_STATUSES,
  PAYMENT_STATUSES,
  SHIPPING_STATUSES,
} from "@/lib/orderStatus";
import AdminEmptyState from "./shared/AdminEmptyState";
import AdminSectionHeader from "./shared/AdminSectionHeader";
import { AdminTableSkeleton, AdminErrorState } from "./shared/AdminStates";
import StatusBadge from "./orders/StatusBadge";
import OrderDetailDialog from "./orders/OrderDetailDialog";
import { formatToman, formatCount } from "@/lib/formatPrice";
import { formatIranDate } from "@/lib/formatDate";

const DEFAULT_FILTERS = {
  q: "",
  paymentStatus: "",
  orderStatus: "",
  shippingStatus: "",
  dateFrom: "",
  dateTo: "",
  minPrice: "",
  maxPrice: "",
  sort: "newest",
};

const EMPTY_RESULT: PaginatedAdminOrders = {
  items: [],
  page: 1,
  pageSize: 20,
  totalItems: 0,
  totalPages: 1,
};

export default function OrdersTab() {
  const [result, setResult] = useState(EMPTY_RESULT);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [detail, setDetail] = useState<AdminOrderDetail | null>(null);
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [appliedFilters, setAppliedFilters] = useState(DEFAULT_FILTERS);
  const [error, setError] = useState("");
  const activeFilterCount = Object.entries(appliedFilters).filter(
    ([key, value]) => value && !(key === "sort" && value === "newest"),
  ).length;

  const loadOrders = useCallback(
    async (page = 1) => {
      setLoading(true);
      setError("");
      try {
        const params = new URLSearchParams({
          page: String(page),
          ...appliedFilters,
        });
        [...params.entries()].forEach(([key, value]) => {
          if (!value) params.delete(key);
        });
        const response = await fetch(`/api/admin/orders?${params}`, {
          cache: "no-store",
        });
        const data = (await response.json()) as PaginatedAdminOrders & {
          error?: string;
        };
        if (!response.ok)
          throw new Error(data.error || "دریافت سفارش‌ها ناموفق بود.");
        setResult(data);
      } catch (loadError) {
        const message =
          loadError instanceof Error
            ? loadError.message
            : "دریافت سفارش‌ها ناموفق بود.";
        setError(message);
        toast.error(message);
      } finally {
        setLoading(false);
      }
    },
    [appliedFilters],
  );

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadOrders(1);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [loadOrders]);

  const openDetail = async (id: string) => {
    const response = await fetch(`/api/admin/orders/${id}`, {
      cache: "no-store",
    });
    const data = (await response.json()) as {
      order?: AdminOrderDetail;
      error?: string;
    };
    if (data.order) setDetail(data.order);
    else toast.error(data.error || "جزئیات سفارش دریافت نشد.");
  };

  const updateStatus = async (status: string, trackingCode: string) => {
    if (!detail) return;
    setUpdating(true);
    try {
      const response = await fetch("/api/admin/action", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "updateOrderStatus",
          payload: { id: detail.id, status, trackingCode },
        }),
      });
      const data = (await response.json()) as {
        error?: string;
        notification?: { sent: boolean; reason?: string };
      };
      if (!response.ok)
        throw new Error(data.error || "تغییر وضعیت ناموفق بود.");
      await Promise.all([loadOrders(result.page), openDetail(detail.id)]);

      // The status change always succeeds on its own; the SMS is best-effort.
      // Tell the operator exactly which happened so they can follow up manually
      // instead of assuming the customer was informed.
      const notification = data.notification;
      if (notification?.sent) {
        toast.success(
          "وضعیت سفارش به‌روزرسانی شد و کد رهگیری برای مشتری ارسال شد.",
        );
      } else if (notification && !notification.sent) {
        toast.warning(
          notification.reason === "missing_tracking_code"
            ? "وضعیت ثبت شد، اما بدون کد رهگیری پیامکی ارسال نشد."
            : notification.reason === "missing_phone"
              ? "وضعیت ثبت شد، اما شماره تماس مشتری موجود نیست."
              : "وضعیت ثبت شد، اما ارسال پیامک کد رهگیری ناموفق بود.",
        );
      } else {
        toast.success("وضعیت سفارش به‌روزرسانی شد.");
      }
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "تغییر وضعیت ناموفق بود.",
      );
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div className="space-y-5">
      <AdminSectionHeader
        title="مدیریت حرفه‌ای سفارش‌ها"
        description="جستجو، فیلتر، رهگیری و گذار امن وضعیت سفارش"
        action={
          activeFilterCount > 0 ? (
            <button
              type="button"
              onClick={() => {
                setFilters(DEFAULT_FILTERS);
                setAppliedFilters(DEFAULT_FILTERS);
              }}
              className="inline-flex min-h-11 items-center gap-1.5 border border-[#ECE7E3] bg-white px-3 text-[11px] font-semibold text-[#1A1A1A] transition-colors hover:border-[#D9A8A0] hover:text-[#B97970]"
            >
              <RotateCcw size={13} aria-hidden="true" />
              حذف {formatCount(activeFilterCount)} فیلتر فعال
            </button>
          ) : undefined
        }
      />

      <form
        onSubmit={(event) => {
          event.preventDefault();
          setAppliedFilters(filters);
        }}
        className="grid gap-2 border border-[#ECE7E3] bg-[#FAF8F6] p-3 sm:grid-cols-2 md:grid-cols-4"
        aria-label="فیلترهای سفارش"
      >
        <label className="relative md:col-span-2">
          <Search
            size={13}
            className="absolute right-2.5 top-3 text-gray-400"
          />
          <input
            value={filters.q}
            onChange={(event) =>
              setFilters({ ...filters, q: event.target.value })
            }
            placeholder="شماره سفارش، نام یا موبایل"
            aria-label="جستجوی سفارش"
            className="w-full border bg-white pr-7! pl-2"
          />
        </label>
        <select
          value={filters.paymentStatus}
          onChange={(event) =>
            setFilters({ ...filters, paymentStatus: event.target.value })
          }
          aria-label="فیلتر وضعیت پرداخت"
          className="border bg-white"
        >
          <option value="">همه وضعیت‌های پرداخت</option>
          {PAYMENT_STATUSES.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>
        <select
          value={filters.orderStatus}
          onChange={(event) =>
            setFilters({ ...filters, orderStatus: event.target.value })
          }
          aria-label="فیلتر وضعیت سفارش"
          className="border bg-white"
        >
          <option value="">همه وضعیت‌های سفارش</option>
          {ORDER_STATUSES.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>
        <select
          value={filters.shippingStatus}
          onChange={(event) =>
            setFilters({ ...filters, shippingStatus: event.target.value })
          }
          aria-label="فیلتر وضعیت ارسال"
          className="border bg-white"
        >
          <option value="">همه وضعیت‌های ارسال</option>
          {SHIPPING_STATUSES.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>
        <input
          type="date"
          value={filters.dateFrom}
          onChange={(event) =>
            setFilters({ ...filters, dateFrom: event.target.value })
          }
          className="border bg-white"
          aria-label="از تاریخ"
        />
        <input
          type="date"
          value={filters.dateTo}
          onChange={(event) =>
            setFilters({ ...filters, dateTo: event.target.value })
          }
          className="border bg-white"
          aria-label="تا تاریخ"
        />
        <select
          value={filters.sort}
          onChange={(event) =>
            setFilters({ ...filters, sort: event.target.value })
          }
          aria-label="مرتب‌سازی سفارش‌ها"
          className="border bg-white"
        >
          <option value="newest">جدیدترین</option>
          <option value="oldest">قدیمی‌ترین</option>
          <option value="highest">بیشترین مبلغ</option>
          <option value="lowest">کمترین مبلغ</option>
        </select>
        <input
          type="number"
          min={0}
          value={filters.minPrice}
          onChange={(event) =>
            setFilters({ ...filters, minPrice: event.target.value })
          }
          placeholder="حداقل مبلغ"
          aria-label="حداقل مبلغ سفارش"
          className="border bg-white"
        />
        <input
          type="number"
          min={0}
          value={filters.maxPrice}
          onChange={(event) =>
            setFilters({ ...filters, maxPrice: event.target.value })
          }
          placeholder="حداکثر مبلغ"
          aria-label="حداکثر مبلغ سفارش"
          className="border bg-white"
        />
        <button
          type="submit"
          className="inline-flex min-h-11 items-center justify-center gap-1 bg-[#1A1A1A] px-4 text-[11px] font-semibold text-white transition-colors hover:bg-[#D9A8A0]"
        >
          <Filter size={12} aria-hidden="true" />
          اعمال فیلترها
        </button>
      </form>

      {loading ? (
        <AdminTableSkeleton rows={6} label="در حال بارگذاری سفارش‌ها" />
      ) : error ? (
        <AdminErrorState
          message={error}
          onRetry={() => void loadOrders(result.page)}
        />
      ) : result.items.length === 0 ? (
        <AdminEmptyState
          title="سفارشی با این فیلترها یافت نشد"
          description={
            activeFilterCount > 0
              ? "فیلترها را بازنشانی کنید تا همه سفارش‌ها نمایش داده شوند."
              : undefined
          }
        />
      ) : (
        <div
          className="overflow-x-auto border border-[#ECE7E3]"
          tabIndex={0}
          role="region"
          aria-label="جدول سفارش‌ها"
        >
          <table className="min-w-262.5 w-full text-right text-[10px]">
            <caption className="sr-only">
              فهرست سفارش‌ها با وضعیت پرداخت، سفارش و ارسال
            </caption>
            <thead className="sticky top-0 z-10 bg-[#FAF8F6]">
              <tr>
                {[
                  "سفارش",
                  "مشتری",
                  "تلفن",
                  "تاریخ",
                  "اقلام",
                  "مبلغ",
                  "پرداخت",
                  "سفارش",
                  "ارسال",
                  "جزئیات",
                ].map((label, index) => (
                  <th
                    key={`${label} - ${index}`}
                    scope="col"
                    className="whitespace-nowrap p-3 font-semibold"
                  >
                    {label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ECE7E3]">
              {result.items.map((order) => (
                <tr key={order.id} className="hover:bg-[#FAF8F6]/50">
                  <td className="p-3 font-mono">
                    {order.id.slice(0, 8).toUpperCase()}
                  </td>
                  <td className="p-3 font-semibold">{order.customerName}</td>
                  <td className="p-3 font-mono">{order.customerPhone}</td>
                  <td className="p-3">{formatIranDate(order.createdAt)}</td>
                  <td className="p-3">{formatCount(order.itemsCount)}</td>
                  <td className="p-3 font-mono">
                    {formatToman(order.totalAmount)}
                  </td>
                  <td className="p-3">
                    <StatusBadge type="payment" value={order.paymentStatus} />
                  </td>
                  <td className="p-3">
                    <StatusBadge type="order" value={order.orderStatus} />
                  </td>
                  <td className="p-3">
                    <StatusBadge type="shipping" value={order.shippingStatus} />
                  </td>
                  <td className="p-3">
                    <button
                      type="button"
                      onClick={() => void openDetail(order.id)}
                      aria-label={`مشاهده جزئیات سفارش ${order.id.slice(0, 8).toUpperCase()}`}
                      className="inline-flex min-h-9 items-center gap-1 border border-transparent px-2 text-[#B97970] transition-colors hover:border-[#ECE7E3] hover:bg-white"
                    >
                      <Eye size={12} aria-hidden="true" />
                      مشاهده
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <nav
        className="flex flex-wrap items-center justify-between gap-2 text-[11px]"
        aria-label="صفحه‌بندی سفارش‌ها"
      >
        <span aria-live="polite">{formatToman(result.totalItems)} سفارش</span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={result.page <= 1 || loading}
            onClick={() => void loadOrders(result.page - 1)}
            className="min-h-9 border border-[#ECE7E3] px-3 transition-colors hover:border-[#D9A8A0] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-[#ECE7E3]"
          >
            قبلی
          </button>
          <span className="px-2 font-mono">
            {formatCount(result.page)} / {formatToman(result.totalPages)}
          </span>
          <button
            type="button"
            disabled={result.page >= result.totalPages || loading}
            onClick={() => void loadOrders(result.page + 1)}
            className="min-h-9 border border-[#ECE7E3] px-3 transition-colors hover:border-[#D9A8A0] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-[#ECE7E3]"
          >
            بعدی
          </button>
        </div>
      </nav>

      {detail && (
        <OrderDetailDialog
          key={`${detail.id}-${detail.orderStatus}-${detail.trackingCode ?? ""}`}
          order={detail}
          updating={updating}
          onClose={() => setDetail(null)}
          onUpdateStatus={updateStatus}
        />
      )}
    </div>
  );
}
