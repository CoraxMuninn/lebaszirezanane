"use client";

import { useCallback, useEffect, useState } from "react";
import { Eye, Search, UsersRound } from "lucide-react";
import { toast } from "sonner";
import type {
  AdminCustomerProfile,
  PaginatedAdminCustomers,
} from "@/lib/types";
import { ROLE_LABELS } from "@/lib/rbac";
import { useAdmin } from "../AdminContext";
import AdminEmptyState from "./shared/AdminEmptyState";
import AdminSectionHeader from "./shared/AdminSectionHeader";
import { AdminTableSkeleton, AdminErrorState } from "./shared/AdminStates";
import CustomerProfileDialog from "./customers/CustomerProfileDialog";
import { formatToman, formatCount } from "@/lib/formatPrice";
import { formatIranDate } from "@/lib/formatDate";

const EMPTY: PaginatedAdminCustomers = {
  items: [],
  page: 1,
  pageSize: 20,
  totalItems: 0,
  totalPages: 1,
};

export default function UsersTab() {
  const { currentRole, currentUserId, handleUpdateUserRole } = useAdmin();
  const [result, setResult] = useState(EMPTY);
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<AdminCustomerProfile | null>(null);
  const [filters, setFilters] = useState({ q: "", role: "", activity: "" });
  const [applied, setApplied] = useState(filters);
  const [error, setError] = useState("");
  const canChangeRoles = currentRole === "OWNER";

  const loadCustomers = useCallback(
    async (page = 1) => {
      setLoading(true);
      setError("");
      try {
        const params = new URLSearchParams({ page: String(page), ...applied });
        [...params.entries()].forEach(([key, value]) => {
          if (!value) params.delete(key);
        });
        const response = await fetch(`/api/admin/customers?${params}`, {
          cache: "no-store",
        });
        const data = (await response.json()) as PaginatedAdminCustomers & {
          error?: string;
        };
        if (!response.ok)
          throw new Error(data.error || "دریافت مشتریان ناموفق بود.");
        setResult(data);
      } catch (loadError) {
        const message =
          loadError instanceof Error
            ? loadError.message
            : "دریافت مشتریان ناموفق بود.";
        setError(message);
        toast.error(message);
      } finally {
        setLoading(false);
      }
    },
    [applied],
  );

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadCustomers(1);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [loadCustomers]);

  const openProfile = async (id: string) => {
    const response = await fetch(`/api/admin/customers/${id}`, {
      cache: "no-store",
    });
    const data = (await response.json()) as {
      customer?: AdminCustomerProfile;
      error?: string;
    };
    if (data.customer) setProfile(data.customer);
    else toast.error(data.error || "پروفایل مشتری دریافت نشد.");
  };

  return (
    <div className="space-y-5">
      <AdminSectionHeader
        title="مدیریت مشتریان"
        description="اطلاعات شخصی، ارزش طول عمر، سفارش‌ها و محصولات خریداری‌شده"
      />

      <form
        onSubmit={(event) => {
          event.preventDefault();
          setApplied(filters);
        }}
        aria-label="فیلترهای مشتریان"
        className="grid gap-2 border border-[#ECE7E3] bg-[#FAF8F6] p-3 sm:grid-cols-2 lg:grid-cols-[1fr_11rem_11rem_auto]"
      >
        <label className="relative">
          <span className="sr-only">جستجوی نام یا موبایل</span>
          <Search
            size={14}
            aria-hidden="true"
            className="absolute right-2.5 top-3 text-gray-400"
          />
          <input
            type="search"
            value={filters.q}
            onChange={(event) =>
              setFilters({ ...filters, q: event.target.value })
            }
            placeholder="جستجوی نام یا موبایل"
            className="w-full border bg-white pr-7! pl-2"
          />
        </label>
        <select
          value={filters.role}
          onChange={(event) =>
            setFilters({ ...filters, role: event.target.value })
          }
          aria-label="فیلتر نقش کاربر"
          className="border bg-white"
        >
          <option value="">همه نقش‌ها</option>
          <option value="CUSTOMER">مشتری</option>
          <option value="ADMIN">مدیر</option>
          <option value="OWNER">مالک</option>
        </select>
        <select
          value={filters.activity}
          onChange={(event) =>
            setFilters({ ...filters, activity: event.target.value })
          }
          aria-label="فیلتر فعالیت خرید"
          className="border bg-white"
        >
          <option value="">همه مشتریان</option>
          <option value="withOrders">دارای سفارش</option>
          <option value="withoutOrders">بدون سفارش</option>
        </select>
        <button
          type="submit"
          className="min-h-7 bg-[#1A1A1A] px-5 text-[11px] font-semibold text-white transition-colors hover:bg-[#D9A8A0]"
        >
          اعمال
        </button>
      </form>

      {loading ? (
        <AdminTableSkeleton rows={6} label="در حال بارگذاری مشتریان" />
      ) : error ? (
        <AdminErrorState
          message={error}
          onRetry={() => void loadCustomers(result.page)}
        />
      ) : result.items.length === 0 ? (
        <AdminEmptyState
          title="مشتری‌ای یافت نشد"
          description="عبارت جست‌وجو یا فیلترها را تغییر دهید."
        />
      ) : (
        <div
          className="overflow-x-auto border border-[#ECE7E3]"
          tabIndex={0}
          role="region"
          aria-label="جدول مشتریان"
        >
          <table className="w-full min-w-[980px] text-right text-[11px]">
            <caption className="sr-only">
              فهرست مشتریان با تعداد سفارش، ارزش خرید و نقش
            </caption>
            <thead className="sticky top-0 z-10 bg-[#FAF8F6]">
              <tr>
                {[
                  "نام",
                  "موبایل",
                  "عضویت",
                  "سفارش‌ها",
                  "کل خرید",
                  "آخرین سفارش",
                  "نقش",
                  "پروفایل",
                ].map((label) => (
                  <th
                    key={label}
                    scope="col"
                    className="whitespace-nowrap p-3 font-semibold"
                  >
                    {label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ECE7E3]">
              {result.items.map((customer) => (
                <tr
                  key={customer.id}
                  className="transition-colors hover:bg-[#FAF8F6]/60"
                >
                  <td className="p-3 font-semibold">{customer.name}</td>
                  <td className="p-3 font-mono">{customer.phone}</td>
                  <td className="p-3">
                    {formatIranDate(customer.registeredAt)}
                  </td>
                  <td className="p-3 font-mono">
                    {formatToman(customer.totalOrders)}
                  </td>
                  <td className="p-3 font-mono">
                    {formatToman(customer.totalSpending)}
                  </td>
                  <td className="p-3">
                    {customer.lastOrderAt
                      ? formatIranDate(customer.lastOrderAt)
                      : "—"}
                  </td>
                  <td className="p-3">
                    {canChangeRoles ? (
                      <select
                        value={customer.role}
                        disabled={customer.id === currentUserId}
                        aria-label={`نقش کاربر ${customer.name}`}
                        title={
                          customer.id === currentUserId
                            ? "تغییر نقش حساب خودتان ممکن نیست."
                            : undefined
                        }
                        onChange={async (event) => {
                          await handleUpdateUserRole(
                            customer.id,
                            event.target.value,
                          );
                          await loadCustomers(result.page);
                        }}
                        className="border bg-white px-1 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <option value="CUSTOMER">مشتری</option>
                        <option value="ADMIN">مدیر</option>
                        <option value="OWNER">مالک</option>
                      </select>
                    ) : (
                      <span>
                        {ROLE_LABELS[
                          customer.role as keyof typeof ROLE_LABELS
                        ] ?? customer.role}
                      </span>
                    )}
                  </td>
                  <td className="p-3">
                    <button
                      type="button"
                      onClick={() => void openProfile(customer.id)}
                      aria-label={`مشاهده پروفایل ${customer.name}`}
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
        aria-label="صفحه‌بندی مشتریان"
      >
        <span className="inline-flex items-center gap-1" aria-live="polite">
          <UsersRound size={13} aria-hidden="true" />
          {formatToman(result.totalItems)} کاربر
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={result.page <= 1 || loading}
            onClick={() => void loadCustomers(result.page - 1)}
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
            onClick={() => void loadCustomers(result.page + 1)}
            className="min-h-9 border border-[#ECE7E3] px-3 transition-colors hover:border-[#D9A8A0] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-[#ECE7E3]"
          >
            بعدی
          </button>
        </div>
      </nav>

      {profile && (
        <CustomerProfileDialog
          customer={profile}
          onClose={() => setProfile(null)}
        />
      )}
    </div>
  );
}
