"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import {
  AlertTriangle,
  Boxes,
  CircleCheck,
  Edit3,
  History,
  PackageX,
  RefreshCw,
  Search,
} from "lucide-react";
import { useAdmin } from "../AdminContext";
import AdminEmptyState from "./shared/AdminEmptyState";
import type { AdminInventoryData, AdminInventoryProduct } from "@/lib/types";
import { INVENTORY_CONFIG } from "@/lib/inventoryConfig";
import { formatToman, formatCount } from "@/lib/formatPrice";
import { formatIranDate, formatIranDateTime } from "@/lib/formatDate";

const EMPTY_DATA: AdminInventoryData = {
  products: [],
  history: [],
  summary: {
    totalProducts: 0,
    availableProducts: 0,
    lowStockProducts: 0,
    outOfStockProducts: 0,
    below20: 0,
    below10: 0,
    below5: 0,
  },
};

function stockStatusPresentation(status: AdminInventoryProduct["stockStatus"]) {
  if (status === "available") {
    return { label: "موجود", className: "bg-emerald-50 text-emerald-700 ring-emerald-200" };
  }
  if (status === "low") {
    return { label: "موجودی کم", className: "bg-amber-50 text-amber-700 ring-amber-200" };
  }
  return { label: "ناموجود", className: "bg-red-50 text-red-700 ring-red-200" };
}

export default function InventoryTab() {
  const {
    products: adminProducts,
    categories,
    setActiveTab,
    handleOpenEditProduct,
  } = useAdmin();
  const [data, setData] = useState<AdminInventoryData>(EMPTY_DATA);
  const [search, setSearch] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [status, setStatus] = useState("");
  const [sort, setSort] = useState("lowest");
  const [threshold, setThreshold] = useState<"" | "5" | "10" | "20">("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const timeout = window.setTimeout(() => {
      const params = new URLSearchParams({ sort });
      if (search.trim()) params.set("search", search.trim());
      if (categoryId) params.set("categoryId", categoryId);
      if (status) params.set("status", status);
      if (threshold) params.set("threshold", threshold);

      setLoading(true);
      setError("");
      fetch(`/api/admin/inventory?${params.toString()}`, {
        cache: "no-store",
        signal: controller.signal,
      })
        .then(async (response) => {
          const result = (await response.json()) as AdminInventoryData & { error?: string };
          if (!response.ok) throw new Error(result.error || "دریافت موجودی ناموفق بود.");
          setData(result);
        })
        .catch((requestError) => {
          if (requestError instanceof DOMException && requestError.name === "AbortError") return;
          setError(requestError instanceof Error ? requestError.message : "دریافت موجودی ناموفق بود.");
        })
        .finally(() => setLoading(false));
    }, search ? 300 : 0);

    return () => {
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, [categoryId, refreshKey, search, sort, status, threshold]);

  const openProductEditor = (productId: string) => {
    const product = adminProducts.find((item) => item.id === productId);
    if (!product) return;
    handleOpenEditProduct(product);
    setActiveTab("products");
  };

  const overviewCards = [
    { label: "کل محصولات", value: data.summary.totalProducts, icon: Boxes, tone: "text-[#B97970]" },
    { label: "موجود", value: data.summary.availableProducts, icon: CircleCheck, tone: "text-emerald-600" },
    { label: "موجودی کم", value: data.summary.lowStockProducts, icon: AlertTriangle, tone: "text-amber-600" },
    { label: "ناموجود", value: data.summary.outOfStockProducts, icon: PackageX, tone: "text-red-600" },
  ];

  return (
    <div className="space-y-7">
      <div className="flex flex-col gap-3 border-b border-[#ECE7E3] pb-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-sm font-bold text-[#1A1A1A]">مدیریت حرفه‌ای موجودی</h2>
          <p className="mt-1 text-[10px] text-gray-500">
            نمای عملیاتی موجودی محصول، SKUهای قابل فروش و تاریخچه تغییرات
          </p>
        </div>
        <button
          type="button"
          onClick={() => setRefreshKey((current) => current + 1)}
          disabled={loading}
          className="inline-flex min-h-10 items-center justify-center gap-1.5 border border-[#ECE7E3] bg-white px-4 text-[10px] font-semibold transition-colors hover:border-[#D9A8A0] disabled:opacity-50"
        >
          <RefreshCw size={13} className={loading ? "animate-spin" : ""} />
          به‌روزرسانی
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {overviewCards.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} className="border border-[#ECE7E3] bg-[#FAF8F6] p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[9px] text-gray-500">{card.label}</span>
                <Icon size={15} className={card.tone} />
              </div>
              <strong className="mt-2 block font-serif text-xl text-[#1A1A1A]">
                {formatCount(card.value)}
              </strong>
            </div>
          );
        })}
      </div>

      <section className="space-y-3 border border-[#ECE7E3] bg-white p-4" aria-labelledby="low-stock-management">
        <div>
          <h3 id="low-stock-management" className="text-xs font-bold text-[#1A1A1A]">مدیریت سریع موجودی کم</h3>
          <p className="mt-1 text-[9px] text-gray-500">فقط محصولات دارای موجودی مثبت و کمتر از آستانه انتخابی</p>
        </div>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          {INVENTORY_CONFIG.lowStockBands.map((band) => {
            const count = band === 20 ? data.summary.below20 : band === 10 ? data.summary.below10 : data.summary.below5;
            const active = threshold === String(band);
            return (
              <button
                key={band}
                type="button"
                onClick={() => {
                  setThreshold(active ? "" : String(band) as "5" | "10" | "20");
                  setStatus("");
                }}
                className={`flex min-h-12 items-center justify-between border px-3 text-[10px] transition-colors ${
                  active
                    ? "border-[#D9A8A0] bg-[#FAF8F6] text-[#B97970]"
                    : "border-[#ECE7E3] hover:border-[#D9A8A0]"
                }`}
              >
                <span>کمتر از {formatCount(band)} عدد</span>
                <strong className="font-mono text-sm">{formatCount(count)}</strong>
              </button>
            );
          })}
        </div>
      </section>

      <section className="space-y-4" aria-labelledby="inventory-products-heading">
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-4">
          <label className="relative sm:col-span-2 xl:col-span-1">
            <Search size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="جست‌وجوی نام محصول"
              className="w-full border pr-9 pl-3" />
          </label>
          <select
            value={categoryId}
            onChange={(event) => setCategoryId(event.target.value)}
            className="border"
            aria-label="فیلتر دسته‌بندی موجودی" >
            <option value="">همه دسته‌ها</option>
            {categories.filter((category) => !category.parentId).map((category) => (
              <option key={category.id} value={category.id}>{category.name}</option>
            ))}
          </select>
          <select
            value={status}
            onChange={(event) => {
              setStatus(event.target.value);
              setThreshold("");
            }}
            className="border"
            aria-label="فیلتر وضعیت موجودی" >
            <option value="">همه وضعیت‌ها</option>
            <option value="available">موجود</option>
            <option value="low">موجودی کم</option>
            <option value="out">ناموجود</option>
          </select>
          <select
            value={sort}
            onChange={(event) => setSort(event.target.value)}
            className="border"
            aria-label="مرتب‌سازی موجودی" >
            <option value="lowest">کمترین موجودی</option>
            <option value="highest">بیشترین موجودی</option>
            <option value="recent">آخرین به‌روزرسانی</option>
          </select>
        </div>

        <div className="flex items-center justify-between border-b border-[#ECE7E3] pb-2">
          <h3 id="inventory-products-heading" className="text-xs font-bold text-[#1A1A1A]">فهرست موجودی محصولات</h3>
          <span className="text-[9px] text-gray-400">{formatCount(data.products.length)} نتیجه</span>
        </div>

        {error ? (
          <p role="alert" className="border border-red-200 bg-red-50 p-3 text-[10px] text-red-700">{error}</p>
        ) : loading && data.products.length === 0 ? (
          <div className="h-48 animate-pulse bg-[#FAF8F6]" />
        ) : data.products.length === 0 ? (
          <AdminEmptyState title="محصولی مطابق فیلترها یافت نشد" />
        ) : (
          <div className="overflow-x-auto border border-[#ECE7E3]">
            <table className="w-full min-w-[820px] text-right text-[10px]">
              <thead className="bg-[#FAF8F6] text-gray-500">
                <tr>
                  <th className="p-3 font-semibold">محصول</th>
                  <th className="p-3 font-semibold">دسته</th>
                  <th className="p-3 font-semibold">موجودی</th>
                  <th className="p-3 font-semibold">SKUهای موجود</th>
                  <th className="p-3 font-semibold">وضعیت</th>
                  <th className="p-3 font-semibold">آخرین تغییر</th>
                  <th className="p-3 font-semibold">عملیات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ECE7E3]">
                {data.products.map((product) => {
                  const presentation = stockStatusPresentation(product.stockStatus);
                  return (
                    <tr key={product.id} className="transition-colors hover:bg-[#FAF8F6]/60">
                      <td className="p-3">
                        <div className="flex items-center gap-3">
                          <div className="relative size-12 shrink-0 overflow-hidden bg-[#FAF8F6]">
                            <Image src={product.image} alt={product.title} fill sizes="48px" className="object-cover" />
                          </div>
                          <strong className="max-w-56 truncate text-[11px] text-[#1A1A1A]">{product.title}</strong>
                        </div>
                      </td>
                      <td className="p-3 text-gray-500">{product.categoryName}</td>
                      <td className="p-3 font-mono text-sm font-bold text-[#1A1A1A]">{formatCount(product.stock)}</td>
                      <td className="p-3 font-mono">
                        {formatCount(product.availableSkuCount)} / {formatToman(product.totalSkuCount)}
                      </td>
                      <td className="p-3">
                        <span className={`inline-flex px-2 py-1 font-semibold ring-1 ring-inset ${presentation.className}`}>
                          {presentation.label}
                        </span>
                      </td>
                      <td className="p-3 text-gray-500">{formatIranDate(product.updatedAt)}</td>
                      <td className="p-3">
                        <button
                          type="button"
                          onClick={() => openProductEditor(product.id)}
                          className="inline-flex items-center gap-1 font-semibold text-[#B97970] hover:underline"
                        >
                          <Edit3 size={12} /> ویرایش موجودی
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="space-y-4 border-t border-[#ECE7E3] pt-6" aria-labelledby="inventory-history-heading">
        <div className="flex items-center gap-2">
          <History size={15} className="text-[#B97970]" />
          <div>
            <h3 id="inventory-history-heading" className="text-xs font-bold text-[#1A1A1A]">تاریخچه موجودی</h3>
            <p className="mt-0.5 text-[9px] text-gray-500">۱۰۰ تغییر اخیر؛ گزارش‌ها غیرقابل ویرایش هستند</p>
          </div>
        </div>
        {data.history.length === 0 ? (
          <AdminEmptyState title="هنوز تغییری در تاریخچه موجودی ثبت نشده است" />
        ) : (
          <div className="space-y-2">
            {data.history.map((entry) => {
              const delta = entry.newQuantity - entry.previousQuantity;
              return (
                <article key={entry.id} className="grid gap-3 border border-[#ECE7E3] bg-white p-3 sm:grid-cols-[1fr_auto_auto] sm:items-center">
                  <div className="min-w-0">
                    <h4 className="truncate text-[11px] font-semibold text-[#1A1A1A]">{entry.productTitle}</h4>
                    <p className="mt-1 text-[9px] text-gray-500">{entry.reason} · {entry.actorName}</p>
                  </div>
                  <div className="flex items-center gap-2 font-mono text-[10px]">
                    <span>{formatCount(entry.previousQuantity)}</span>
                    <span className="text-gray-300">←</span>
                    <strong>{formatCount(entry.newQuantity)}</strong>
                    <span className={delta > 0 ? "text-emerald-600" : delta < 0 ? "text-red-600" : "text-gray-400"} dir="ltr">
                      ({delta > 0 ? "+" : ""}{formatCount(delta)})
                    </span>
                  </div>
                  <time className="text-[9px] text-gray-400" dateTime={entry.createdAt}>
                    {formatIranDateTime(entry.createdAt)}
                  </time>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
