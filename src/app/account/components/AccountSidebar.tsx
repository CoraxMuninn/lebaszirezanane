"use client";

import { useRef } from "react";
import { LogOut } from "lucide-react";
import { useAccount } from "../AccountContext";
import { ACCOUNT_TABS, type AccountTabId } from "../accountTabs";
import { formatCount } from "@/lib/formatPrice";

/**
 * Account dashboard navigation.
 *
 * Mobile/tablet: full-width vertical menu buttons stacked above the selected
 * section. Desktop (>1024px): preserves the existing right-side sticky rail.
 */
export default function AccountSidebar({
  onTabSelect,
  mobileSectionOpen = false,
}: {
  onTabSelect?: (tabId: AccountTabId) => void;
  mobileSectionOpen?: boolean;
}) {
  const { activeTab, setActiveTab, handleLogout, orders, addresses, wishlistProducts } = useAccount();
  const listRef = useRef<HTMLDivElement | null>(null);

  const counts: Partial<Record<AccountTabId, number>> = {
    orders: orders.length,
    addresses: addresses.length,
    wishlist: wishlistProducts.length,
  };

  const selectTab = (tabId: AccountTabId) => {
    if (onTabSelect) onTabSelect(tabId);
    else setActiveTab(tabId);
  };

  const focusTab = (index: number) => {
    const buttons = listRef.current?.querySelectorAll<HTMLButtonElement>('[role="tab"]');
    if (!buttons?.length) return;
    const next = (index + buttons.length) % buttons.length;
    buttons[next].focus();
    selectTab(ACCOUNT_TABS[next].id);
    buttons[next].scrollIntoView({ block: "nearest", inline: "nearest" });
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
    // RTL + vertical tablist: Down/Left advance, Up/Right move back.
    switch (event.key) {
      case "ArrowLeft":
      case "ArrowDown":
        event.preventDefault();
        focusTab(index + 1);
        break;
      case "ArrowRight":
      case "ArrowUp":
        event.preventDefault();
        focusTab(index - 1);
        break;
      case "Home":
        event.preventDefault();
        focusTab(0);
        break;
      case "End":
        event.preventDefault();
        focusTab(ACCOUNT_TABS.length - 1);
        break;
      default:
        break;
    }
  };

  return (
    <nav
      aria-label="بخش‌های حساب کاربری"
      className={`sharp-corners border border-[#ECE7E3] bg-[#FAF8F6] p-2.5 min-[1025px]:sticky min-[1025px]:top-6 min-[1025px]:col-span-1 min-[1025px]:p-4 ${
        mobileSectionOpen ? "hidden min-[1025px]:block" : ""
      }`}
    >
      <div className="mb-2.5 flex items-center justify-between gap-3 border-b border-[#ECE7E3] pb-2.5 min-[1025px]:hidden">
        <div className="min-w-0">
          <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#B97970]">
            Customer Dashboard
          </p>
          <h2 className="mt-0.5 text-xs font-bold text-[#1A1A1A]">انتخاب بخش حساب کاربری</h2>
        </div>
        <span aria-hidden="true" className="h-7 w-px shrink-0 bg-[#D9A8A0]" />
      </div>

      <div
        ref={listRef}
        role="tablist"
        aria-orientation="vertical"
        className="flex flex-col gap-1.5 min-[1025px]:gap-1"
      >
        {ACCOUNT_TABS.map((tab, index) => {
          const isActive = activeTab === tab.id;
          const count = counts[tab.id];
          const Icon = tab.icon;

          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              id={`account-tab-${tab.id}`}
              aria-selected={isActive}
              aria-controls="account-panel-content"
              tabIndex={isActive ? 0 : -1}
              onClick={() => selectTab(tab.id)}
              onKeyDown={(event) => handleKeyDown(event, index)}
              className={`sharp-corners touch-press group relative flex min-h-11 w-full items-center gap-2.5 border border-[#ECE7E3] px-3.5 py-2.5 text-right text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D9A8A0] min-[1025px]:min-h-11 min-[1025px]:gap-2.5 min-[1025px]:border-0 min-[1025px]:border-r-2 min-[1025px]:border-transparent min-[1025px]:px-4 min-[1025px]:py-3 ${
                isActive
                  ? "border-[#D9A8A0] bg-white text-[#B97970] shadow-sm shadow-[#D9A8A0]/10 min-[1025px]:border-[#D9A8A0] min-[1025px]:shadow-none"
                  : "bg-white/55 text-[#6F6F6F] hover:border-[#D9A8A0]/60 hover:bg-white hover:text-[#1A1A1A] min-[1025px]:bg-transparent min-[1025px]:hover:bg-white/70"
              }`}
            >
              <span
                aria-hidden="true"
                className={`flex size-7 shrink-0 items-center justify-center border transition-colors min-[1025px]:size-auto min-[1025px]:border-0 ${
                  isActive
                    ? "border-[#D9A8A0]/45 bg-[#FAF8F6] text-[#B97970]"
                    : "border-[#ECE7E3] bg-white text-[#8A817B] group-hover:text-[#B97970] min-[1025px]:bg-transparent"
                }`}
              >
                <Icon size={16} strokeWidth={isActive ? 2 : 1.8} />
              </span>
              <span className="min-w-0 flex-1 whitespace-normal leading-5">{tab.label}</span>
              {typeof count === "number" && count > 0 && (
                <span
                  aria-label={`${formatCount(count)} مورد`}
                  className={`shrink-0 border px-1.5 py-0.5 font-mono text-[10px] leading-none min-[1025px]:border-0 min-[1025px]:bg-[#ECE7E3]/70 min-[1025px]:px-1.5 min-[1025px]:py-0.5 min-[1025px]:text-[#6F6F6F] ${
                    isActive
                      ? "border-[#D9A8A0]/35 bg-[#FAF8F6] text-[#B97970]"
                      : "border-transparent bg-[#ECE7E3]/70 text-[#6F6F6F]"
                  }`}
                >
                  {formatCount(count)}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <button
        type="button"
        onClick={handleLogout}
        className="sharp-corners touch-press mt-2.5 flex min-h-11 w-full items-center justify-center gap-2 border border-red-100 bg-white px-3.5 py-2.5 text-xs font-semibold text-red-600 transition-colors hover:border-red-200 hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-300 min-[1025px]:mt-4 min-[1025px]:min-h-11 min-[1025px]:justify-start min-[1025px]:gap-2.5 min-[1025px]:border-0 min-[1025px]:border-r-2 min-[1025px]:border-transparent min-[1025px]:bg-transparent min-[1025px]:px-4 min-[1025px]:py-3 min-[1025px]:text-right"
      >
        <LogOut size={16} aria-hidden="true" />
        خروج از حساب کاربری
      </button>
    </nav>
  );
}
