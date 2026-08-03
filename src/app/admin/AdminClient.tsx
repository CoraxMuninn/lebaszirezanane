"use client";

import { useEffect } from "react";
import dynamic from "next/dynamic";
import { AdminProvider, useAdmin } from "./AdminContext";
import AdminHeader from "./components/AdminHeader";
import AdminTabs, { ADMIN_TABS, ADMIN_TAB_IDS } from "./components/AdminTabs";
import OverviewTab from "./components/OverviewTab";

const tabLoading = () => (
  <div className="space-y-4" role="status" aria-live="polite" aria-label="در حال بارگذاری بخش مدیریت">
    <div className="skeleton-shimmer h-7 w-48" />
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {Array.from({ length: 4 }).map((_, index) => (
        <div key={index} className="skeleton-shimmer h-24 border border-[#ECE7E3]" />
      ))}
    </div>
    <div className="skeleton-shimmer h-52 border border-[#ECE7E3]" />
    <span className="sr-only">در حال بارگذاری بخش مدیریت</span>
  </div>
);
const ProductsTab = dynamic(() => import("./components/ProductsTab"), { loading: tabLoading });
const InventoryTab = dynamic(() => import("./components/InventoryTab"), { loading: tabLoading });
const CategoriesTab = dynamic(() => import("./components/CategoriesTab"), { loading: tabLoading });
const ArticlesTab = dynamic(() => import("./components/ArticlesTab"), { loading: tabLoading });
const OrdersTab = dynamic(() => import("./components/OrdersTab"), { loading: tabLoading });
const DiscountsTab = dynamic(() => import("./components/DiscountsTab"), { loading: tabLoading });
const PromotionsTab = dynamic(() => import("./components/PromotionsTab"), { loading: tabLoading });
const ShippingSettingsTab = dynamic(() => import("./components/ShippingSettingsTab"), { loading: tabLoading });
const ReviewsTab = dynamic(() => import("./components/ReviewsTab"), { loading: tabLoading });
const UsersTab = dynamic(() => import("./components/UsersTab"), { loading: tabLoading });
import type { AdminData } from "@/lib/types";

interface AdminClientProps extends AdminData {
  currentUserId: string;
  currentRole: string;
}

export default function AdminClient({
  products,
  categories,
  articles,
  reviews,
  discountCodes,
  dashboardMetrics,
  currentUserId,
  currentRole,
}: AdminClientProps) {
  return (
    <AdminProvider
      initialProducts={products}
      initialCategories={categories}
      initialArticles={articles}
      initialReviews={reviews}
      initialDiscountCodes={discountCodes}
      initialDashboardMetrics={dashboardMetrics}
      currentUserId={currentUserId}
      currentRole={currentRole}
    >
      <AdminClientInner />
    </AdminProvider>
  );
}

/** Main orchestrator: composes the header, navigation rail and the active tab. */
function AdminClientInner() {
  const { activeTab, setActiveTab } = useAdmin();

  // Deep-linkable sections: `#products`, `#orders`, ... so admins can bookmark
  // and share a tab, and a page refresh keeps them where they were. Purely
  // client-side (hash never reaches the server), so no routing/RBAC change.
  useEffect(() => {
    const applyHash = () => {
      const hash = window.location.hash.replace("#", "");
      if (hash && ADMIN_TAB_IDS.includes(hash)) setActiveTab(hash);
    };
    applyHash();
    window.addEventListener("hashchange", applyHash);
    return () => window.removeEventListener("hashchange", applyHash);
  }, [setActiveTab]);

  useEffect(() => {
    if (window.location.hash.replace("#", "") !== activeTab) {
      window.history.replaceState(null, "", `#${activeTab}`);
    }
  }, [activeTab]);

  const activeLabel = ADMIN_TABS.find((tab) => tab.id === activeTab)?.label ?? "";

  return (
    <div
      className="relative space-y-5 text-right font-light sm:space-y-8"
      dir="rtl"
      /* Opts the admin panel into the denser `compact` field size step
         defined in globals.css, instead of every admin field hard-coding a
         height. Storefront surfaces keep the comfortable `default` step. */
      data-admin-surface=""
    >
      <a
        href="#admin-panel-content"
        className="sr-only focus:not-sr-only focus:absolute focus:right-0 focus:top-0 focus:z-50 focus:border focus:border-[#D9A8A0] focus:bg-white focus:px-4 focus:py-2 focus:text-xs focus:font-semibold"
      >
        پرش به محتوای اصلی
      </a>

      <AdminHeader />

      {/* Side-by-side Layout (Tabs list + Panel Content) */}
      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-12 lg:gap-8">
        <AdminTabs />

        {/* Tab Panels Content area (Span 9) */}
        <main
          id="admin-panel-content"
          role="tabpanel"
          aria-labelledby={`admin-tab-${activeTab}`}
          aria-label={activeLabel}
          tabIndex={-1}
          className="min-h-[60vh] border border-[#ECE7E3] bg-white p-3 shadow-sm outline-none sm:p-6 lg:col-span-9 lg:p-8"
        >
          {activeTab === "overview" && <OverviewTab />}
          {activeTab === "products" && <ProductsTab />}
          {activeTab === "inventory" && <InventoryTab />}
          {activeTab === "categories" && <CategoriesTab />}
          {activeTab === "articles" && <ArticlesTab />}
          {activeTab === "orders" && <OrdersTab />}
          {activeTab === "discounts" && <DiscountsTab />}
          {activeTab === "promotions" && <PromotionsTab />}
          {activeTab === "shipping" && <ShippingSettingsTab />}
          {activeTab === "reviews" && <ReviewsTab />}
          {activeTab === "users" && <UsersTab />}
        </main>
      </div>
    </div>
  );
}
