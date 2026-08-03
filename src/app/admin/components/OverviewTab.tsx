"use client";

import { useEffect } from "react";
import {
  Boxes,
  PackageCheck,
  RefreshCw,
  ShoppingBag,
  TrendingUp,
  Users,
} from "lucide-react";
import { useAdmin } from "../AdminContext";
import AdminCard from "./shared/AdminCard";
import InventoryCapacityChart from "./dashboard/InventoryCapacityChart";
import InventoryDistributionChart from "./dashboard/InventoryDistributionChart";
import LowStockProducts from "./dashboard/LowStockProducts";
import SalesTrendChart from "./dashboard/SalesTrendChart";
import { INVENTORY_CONFIG } from "@/lib/inventoryConfig";
import { formatToman, formatCount } from "@/lib/formatPrice";

/** Database-backed overview with periodic cross-session inventory refresh. */
export default function OverviewTab() {
  const { dashboardMetrics, dashboardRefreshing, refreshDashboard } = useAdmin();

  useEffect(() => {
    const interval = window.setInterval(() => {
      void refreshDashboard();
    }, INVENTORY_CONFIG.dashboardRefreshIntervalMs);
    const handleVisibility = () => {
      if (document.visibilityState === "visible") void refreshDashboard();
    };
    document.addEventListener("visibilitychange", handleVisibility);
    return () => {
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [refreshDashboard]);

  const refreshSeconds = INVENTORY_CONFIG.dashboardRefreshIntervalMs / 1000;
  const lowStockLimit = INVENTORY_CONFIG.lowStockProductLimit;
  const updatedAt = new Date(dashboardMetrics.generatedAt).toLocaleTimeString("fa-IR", {
    hour: "2-digit",
    minute: "2-digit",
  });

  const stats = [
    {
      label: "مجموع درآمد پرداخت‌شده",
      value: `${formatToman(dashboardMetrics.totalRevenue)} تومان`,
      icon: TrendingUp,
    },
    {
      label: "کل سفارش‌های ثبت‌شده",
      value: `${formatToman(dashboardMetrics.totalOrders)} سفارش`,
      icon: ShoppingBag,
    },
    {
      label: "محصولات فعال در سیستم",
      value: `${formatToman(dashboardMetrics.totalProducts)} محصول`,
      icon: Boxes,
    },
    {
      label: "کاربران ثبت‌نام‌شده",
      value: `${formatToman(dashboardMetrics.totalUsers)} کاربر`,
      icon: Users,
    },
  ];

  return (
    <div className="space-y-7">
      <div className="flex flex-col gap-3 border-b border-[#ECE7E3] pb-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-sm font-bold text-[#1A1A1A]">پیشخوان زنده فروش و انبار</h2>
          <p className="mt-1 text-[9px] text-gray-500">آخرین همگام‌سازی با پایگاه داده: {updatedAt}</p>
        </div>
        <button
          type="button"
          onClick={() => void refreshDashboard()}
          disabled={dashboardRefreshing}
          className="inline-flex min-h-9 items-center justify-center gap-1.5 border border-[#ECE7E3] bg-white px-3 text-[10px] font-semibold text-[#1A1A1A] transition-colors hover:border-[#D9A8A0] hover:text-[#B97970] disabled:cursor-wait disabled:opacity-60"
        >
          <RefreshCw size={13} className={dashboardRefreshing ? "animate-spin" : ""} />
          {dashboardRefreshing ? "در حال دریافت..." : "به‌روزرسانی لحظه‌ای"}
        </button>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <AdminCard key={stat.label} className="bg-[#FAF8F6] p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <span className="block text-[9px] text-[#6F6F6F]">{stat.label}</span>
                  <strong className="mt-2 block truncate font-serif text-sm text-[#1A1A1A]" title={stat.value}>
                    {stat.value}
                  </strong>
                </div>
                <span className="flex size-8 shrink-0 items-center justify-center bg-white text-[#B97970] shadow-sm">
                  <Icon size={15} />
                </span>
              </div>
            </AdminCard>
          );
        })}
      </div>

      <AdminCard className="space-y-4 bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#ECE7E3] pb-3">
          <div>
            <h3 className="text-xs font-bold text-[#1A1A1A]">
              روند درآمد واقعی {formatCount(INVENTORY_CONFIG.salesTrendMonths)} ماه اخیر
            </h3>
            <p className="mt-1 text-[9px] text-gray-500">فقط سفارش‌هایی با پرداخت تاییدشده</p>
          </div>
          <span className="bg-[#FAF8F6] px-2.5 py-1 text-[9px] font-semibold text-[#B97970]">PAID REVENUE</span>
        </div>
        <SalesTrendChart months={dashboardMetrics.monthlySales} />
      </AdminCard>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <AdminCard className="space-y-5 bg-white p-5">
          <div className="flex items-center gap-2 border-b border-[#ECE7E3] pb-3">
            <PackageCheck size={15} className="text-[#B97970]" />
            <div>
              <h3 className="text-xs font-bold text-[#1A1A1A]">ظرفیت فیزیکی انبار</h3>
              <p className="mt-0.5 text-[9px] text-gray-500">مجموع موجودی تمام رنگ‌ها و سایزها</p>
            </div>
          </div>
          <InventoryCapacityChart metrics={dashboardMetrics} />
        </AdminCard>

        <AdminCard className="space-y-5 bg-white p-5">
          <div className="border-b border-[#ECE7E3] pb-3">
              <h3 className="text-xs font-bold text-[#1A1A1A]">توزیع موجودی دسته‌های اصلی</h3>
            <p className="mt-1 text-[9px] text-gray-500">موجودی زیر‌دسته‌ها در دسته اصلی تجمیع شده است</p>
          </div>
          <InventoryDistributionChart
            categories={dashboardMetrics.inventoryByCategory}
            currentInventory={dashboardMetrics.currentInventory}
            warehouseCapacity={dashboardMetrics.warehouseCapacity}
          />
        </AdminCard>
      </div>

      <AdminCard className="space-y-4 bg-white p-5">
        <div className="flex flex-wrap items-end justify-between gap-2 border-b border-[#ECE7E3] pb-3">
          <div>
            <h3 className="text-xs font-bold text-[#1A1A1A]">Low Stock Products</h3>
            <p className="mt-1 text-[9px] text-gray-500">
              {formatCount(lowStockLimit)} محصول با کمترین موجودی کل، از کم به زیاد
            </p>
          </div>
          <span className="text-[9px] text-gray-400">
            به‌روزرسانی خودکار هر {formatCount(refreshSeconds)} ثانیه
          </span>
        </div>
        <LowStockProducts products={dashboardMetrics.lowStockProducts} />
      </AdminCard>
    </div>
  );
}
