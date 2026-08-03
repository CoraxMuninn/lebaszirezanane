"use client";

import React, { useCallback, useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";
import { AccountProvider, useAccount } from "./AccountContext";
import AccountHeader from "./components/AccountHeader";
import AccountSidebar from "./components/AccountSidebar";
import { ACCOUNT_TABS, isAccountTabId, type AccountTabId } from "./accountTabs";
import DashboardSection from "./components/DashboardSection";
import OrderSection from "./components/OrderSection";
import AddressSection from "./components/AddressSection";
import WishlistSection from "./components/WishlistSection";
import ProfileSection from "./components/ProfileSection";
import type { UserPayload, OrderPayload, WishlistProduct } from "@/lib/types";

interface AccountClientProps {
  user: UserPayload;
  orders: OrderPayload[];
  wishlistProducts: WishlistProduct[];
}

const isBelowDesktop = () => window.matchMedia("(max-width: 1024px)").matches;

function AccountClientInner() {
  const { activeTab, setActiveTab } = useAccount();
  const [mobileSectionOpen, setMobileSectionOpen] = useState(false);

  // Deep-linkable account sections (`/account#orders`), so "my orders" links,
  // bookmarks and browser refreshes land on the right panel. On mobile/tablet,
  // a valid hash opens the dedicated section view; an empty hash returns to the
  // dashboard menu.
  useEffect(() => {
    const applyLocation = () => {
      const hash = window.location.hash.replace("#", "");

      if (hash && isAccountTabId(hash)) {
        setActiveTab(hash);
        if (isBelowDesktop()) setMobileSectionOpen(true);
        return;
      }

      if (isBelowDesktop()) setMobileSectionOpen(false);
    };

    applyLocation();
    window.addEventListener("hashchange", applyLocation);
    window.addEventListener("popstate", applyLocation);
    return () => {
      window.removeEventListener("hashchange", applyLocation);
      window.removeEventListener("popstate", applyLocation);
    };
  }, [setActiveTab]);

  useEffect(() => {
    // While the mobile/tablet menu is visible, keep `/account` clean instead of
    // forcing the last active hash back into the URL. Desktop keeps the
    // established hash behavior unchanged.
    if (isBelowDesktop() && !mobileSectionOpen) return;

    if (window.location.hash.replace("#", "") !== activeTab) {
      window.history.replaceState(null, "", `#${activeTab}`);
    }
  }, [activeTab, mobileSectionOpen]);

  const handleTabSelect = useCallback(
    (tabId: AccountTabId) => {
      setActiveTab(tabId);

      if (!isBelowDesktop()) return;

      setMobileSectionOpen(true);
      if (window.location.hash.replace("#", "") !== tabId) {
        window.history.pushState(null, "", `#${tabId}`);
      }
    },
    [setActiveTab],
  );

  const handleMobileBack = useCallback(() => {
    setMobileSectionOpen(false);

    if (isBelowDesktop() && window.location.hash) {
      window.history.replaceState(null, "", `${window.location.pathname}${window.location.search}`);
    }
  }, []);

  const activeLabel = ACCOUNT_TABS.find((tab) => tab.id === activeTab)?.label ?? "";

  return (
    <div className="flex flex-col space-y-4 text-right min-[1025px]:space-y-8" dir="rtl">
      <div className={mobileSectionOpen ? "hidden min-[1025px]:block" : ""}>
        <AccountHeader />
      </div>

      <div className="grid grid-cols-1 items-start gap-4 min-[1025px]:grid-cols-4 min-[1025px]:gap-8">
        {/* RIGHT SIDE: Vertical Tab Buttons (Span 1) */}
        <AccountSidebar onTabSelect={handleTabSelect} mobileSectionOpen={mobileSectionOpen} />

        {/* LEFT SIDE: Dynamic Tab Content Panel (Span 3) */}
        <div
          id="account-panel-content"
          role="tabpanel"
          aria-labelledby={`account-tab-${activeTab}`}
          aria-label={activeLabel}
          tabIndex={-1}
          className={`min-h-[50vh] scroll-mt-24 outline-none min-[1025px]:col-span-3 ${
            mobileSectionOpen ? "block" : "hidden min-[1025px]:block"
          }`}
        >
          <div className="mb-3 flex items-center gap-2.5 border-b border-[#ECE7E3] pb-2.5 min-[1025px]:hidden">
            <button
              type="button"
              onClick={handleMobileBack}
              aria-label="بازگشت به منوی داشبورد"
              className="sharp-corners touch-press inline-flex size-10 shrink-0 items-center justify-center border border-[#ECE7E3] bg-white text-[#1A1A1A] transition-colors hover:border-[#D9A8A0] hover:text-[#B97970] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D9A8A0]"
            >
              <ArrowRight size={16} aria-hidden="true" />
            </button>
            <h2 className="min-w-0 text-[13px] font-bold text-[#1A1A1A]">{activeLabel}</h2>
          </div>

          {activeTab === "dashboard" && <DashboardSection />}
          {activeTab === "orders" && <OrderSection />}
          {activeTab === "addresses" && <AddressSection />}
          {activeTab === "wishlist" && <WishlistSection />}
          {activeTab === "edit-profile" && <ProfileSection />}
        </div>
      </div>
    </div>
  );
}

export default function AccountClient({ user, orders, wishlistProducts }: AccountClientProps) {
  return (
    <AccountProvider user={user} orders={orders} wishlistProducts={wishlistProducts}>
      <AccountClientInner />
    </AccountProvider>
  );
}
