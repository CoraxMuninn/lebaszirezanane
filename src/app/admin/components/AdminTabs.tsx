"use client";

import { useRef } from "react";
import {
  LayoutDashboard,
  ShoppingBag,
  FolderTree,
  FileText,
  CreditCard,
  Percent,
  MessageSquare,
  Users,
  BadgePercent,
  Truck,
  Warehouse,
} from "lucide-react";
import { useAdmin } from "../AdminContext";

export interface AdminTabDefinition {
  id: string;
  label: string;
  icon: React.ReactNode;
}

/** Single source of truth for the admin sections (also used for deep links). */
export const ADMIN_TABS: AdminTabDefinition[] = [
  { id: "overview", label: "خلاصه فعالیت‌ها", icon: <LayoutDashboard size={15} /> },
  { id: "products", label: "محصولات باکیفیت", icon: <ShoppingBag size={15} /> },
  { id: "inventory", label: "مدیریت موجودی", icon: <Warehouse size={15} /> },
  { id: "categories", label: "دسته‌بندی‌های پویا", icon: <FolderTree size={15} /> },
  { id: "articles", label: "مقالات مجله", icon: <FileText size={15} /> },
  { id: "orders", label: "سفارش‌های واصله", icon: <CreditCard size={15} /> },
  { id: "discounts", label: "کوپن‌های تخفیف", icon: <Percent size={15} /> },
  { id: "promotions", label: "پروموشن‌ها", icon: <BadgePercent size={15} /> },
  { id: "shipping", label: "تنظیمات ارسال", icon: <Truck size={15} /> },
  { id: "reviews", label: "نظرات و دیدگاه‌ها", icon: <MessageSquare size={15} /> },
  { id: "users", label: "مدیریت مشتریان", icon: <Users size={15} /> },
];

export const ADMIN_TAB_IDS = ADMIN_TABS.map((tab) => tab.id);

/**
 * Left navigation rail listing every admin section.
 *
 * Implemented as a real ARIA tablist with roving tabindex + arrow/Home/End
 * keyboard support, so the panel is fully operable without a mouse. On phones
 * it degrades to a horizontally scrollable rail that auto-centres the active
 * tab.
 */
export default function AdminTabs() {
  const { activeTab, setActiveTab } = useAdmin();
  const listRef = useRef<HTMLDivElement | null>(null);

  const focusTab = (index: number) => {
    const buttons = listRef.current?.querySelectorAll<HTMLButtonElement>('[role="tab"]');
    if (!buttons?.length) return;
    const next = (index + buttons.length) % buttons.length;
    buttons[next].focus();
    setActiveTab(ADMIN_TABS[next].id);
    buttons[next].scrollIntoView({ block: "nearest", inline: "center" });
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
    // RTL rail: ArrowLeft moves forward, ArrowRight moves back.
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
        focusTab(ADMIN_TABS.length - 1);
        break;
      default:
        break;
    }
  };

  return (
    <nav
      className="scrollbar-none sticky top-0 z-20 overflow-x-auto border border-[#ECE7E3] bg-white p-2 shadow-sm lg:top-6 lg:col-span-3 lg:overflow-visible lg:p-4"
      aria-label="بخش‌های پنل مدیریت"
    >
      <div ref={listRef} role="tablist" aria-orientation="vertical" className="flex min-w-max gap-1 lg:min-w-0 lg:flex-col">
        {ADMIN_TABS.map((tab, index) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              id={`admin-tab-${tab.id}`}
              aria-selected={isActive}
              aria-controls="admin-panel-content"
              tabIndex={isActive ? 0 : -1}
              onClick={() => setActiveTab(tab.id)}
              onKeyDown={(event) => handleKeyDown(event, index)}
              className={`flex min-h-11 shrink-0 items-center gap-2 border-b-2 px-3 py-2.5 text-right text-[11px] font-semibold transition-colors lg:w-full lg:border-b-0 lg:border-r-2 lg:px-4 lg:text-xs ${
                isActive
                  ? "border-[#D9A8A0] bg-[#FAF8F6] font-bold text-[#B97970]"
                  : "border-transparent text-[#6F6F6F] hover:bg-[#FAF8F6] hover:text-[#1A1A1A]"
              }`}
            >
              <span aria-hidden="true" className="shrink-0">
                {tab.icon}
              </span>
              <span className="whitespace-nowrap">{tab.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
