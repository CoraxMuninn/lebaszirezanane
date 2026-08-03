"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import {
  Search,
  X,
  ChevronDown,
  Store,
  BookOpen,
  PhoneCall,
  Info,
  Heart,
  LogIn,
  UserPlus,
  LayoutDashboard,
} from "lucide-react";
import { isAtLeastAdmin } from "@/lib/rbac";
import { useSwipeToClose } from "./useSwipeToClose";
import { cn } from "@/lib/utils";

export interface CategoryNode {
  id: string;
  name: string;
  slug: string;
  parentId: string | null;
  children?: CategoryNode[];
}

interface MobileMenuDrawerProps {
  open: boolean;
  onClose: () => void;
  categories: CategoryNode[];
}

type MenuTab = "categories" | "menu";

/**
 * Mobile hamburger drawer sliding in from the RIGHT edge (RTL-natural).
 *
 * The content is split into two tabs — "Categories" and "Menu" — with a
 * lightweight sliding underline indicator for the active tab and a fast,
 * subtle fade/slide transition between tab panels.
 *
 *   - Categories tab: the main product categories as a collapsible accordion.
 *   - Menu tab: the complete existing navigation (links, auth items, icons).
 */
export default function MobileMenuDrawer({
  open,
  onClose,
  categories,
}: MobileMenuDrawerProps) {
  const router = useRouter();
  const { data: session } = useSession();
  const [query, setQuery] = useState("");
  const [expanded, setExpanded] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<MenuTab>("categories");
  const inputRef = useRef<HTMLInputElement>(null);
  const { panelRef, onTouchStart, onTouchMove, onTouchEnd } = useSwipeToClose(
    "right",
    onClose,
  );

  // Sliding indicator geometry (measured once + on tab change/resize).
  const tabListRef = useRef<HTMLDivElement>(null);
  const catTabRef = useRef<HTMLButtonElement>(null);
  const menuTabRef = useRef<HTMLButtonElement>(null);
  const [indicator, setIndicator] = useState<{ left: number; width: number }>({
    left: 0,
    width: 0,
  });

  const isAdminUser = isAtLeastAdmin(session?.user?.role);

  // Move focus to the search field when the drawer opens.
  useEffect(() => {
    if (open) {
      const t = setTimeout(
        () => inputRef.current?.focus({ preventScroll: true }),
        320,
      );
      return () => clearTimeout(t);
    }
  }, [open]);

  // Measure the active tab button to slide the underline under it.
  useEffect(() => {
    const updateIndicator = () => {
      const target =
        activeTab === "categories" ? catTabRef.current : menuTabRef.current;
      const list = tabListRef.current;
      if (target && list) {
        const listRect = list.getBoundingClientRect();
        const tabRect = target.getBoundingClientRect();
        setIndicator({
          left: tabRect.left - listRect.left,
          width: tabRect.width,
        });
      }
    };
    updateIndicator();
    window.addEventListener("resize", updateIndicator);
    return () => window.removeEventListener("resize", updateIndicator);
  }, [activeTab, open]);

  // Collapse the accordion when the drawer closes (state-adjust-during-render
  // pattern — avoids a cascading setState inside an effect).
  const [prevOpen, setPrevOpen] = useState(open);
  if (prevOpen !== open) {
    setPrevOpen(open);
    if (!open) {
      setExpanded(null);
      setActiveTab("categories");
    }
  }

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    if (!q) return;
    onClose();
    setQuery("");
    router.push(`/shop?search=${encodeURIComponent(q)}`);
  };

  const navItems: { href: string; label: string; icon: React.ReactNode }[] = [
    { href: "/shop", label: "فروشگاه", icon: <Store size={16} /> },
    { href: "/blog", label: "مقالات", icon: <BookOpen size={16} /> },
    { href: "/contact", label: "تماس با ما", icon: <PhoneCall size={16} /> },
    { href: "/about", label: "درباره ما", icon: <Info size={16} /> },
    { href: "/wishlist", label: "علاقه‌مندی‌ها", icon: <Heart size={16} /> },
    ...(session
      ? [
          {
            href: isAdminUser ? "/admin" : "/account",
            label: "حساب کاربری",
            icon: <LayoutDashboard size={16} />,
          },
        ]
      : [
          { href: "/login", label: "ورود", icon: <LogIn size={16} /> },
          { href: "/login", label: "ثبت‌نام", icon: <UserPlus size={16} /> },
        ]),
  ];

  const tabs: { id: MenuTab; label: string }[] = [
    { id: "categories", label: "دسته‌بندی‌ها" },
    { id: "menu", label: "منو" },
  ];

  return (
    <div
      className={`md:hidden fixed inset-0 z-50 ${open ? "" : "pointer-events-none"}`}
      aria-hidden={!open}
      inert={!open}
    >
      {/* Backdrop */}
      <div
        onClick={onClose}
        aria-hidden="true"
        className={`absolute inset-0 bg-[#1A1A1A]/40 backdrop-blur-sm transition-opacity duration-300 ${
          open ? "opacity-100" : "opacity-0"
        }`}
      />

      {/* Panel — right side */}
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label="منوی اصلی"
        dir="rtl"
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
        className={`absolute inset-y-0 right-0 w-[90vw] max-w-md bg-white shadow-2xl flex flex-col will-change-transform transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] overscroll-contain ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
        style={{
          paddingTop: "env(safe-area-inset-top)",
          paddingBottom: "env(safe-area-inset-bottom)",
        }}
      >
        {/* Top bar: brand + close */}
        <div className="flex items-center justify-between px-5 h-14 border-b border-[#ECE7E3] shrink-0">
          <div className="flex flex-col">
            <span className="font-serif text-lg font-extrabold tracking-[0.2em] text-[#1A1A1A] leading-none uppercase">
              LEBAS
            </span>
            <span className="text-[7px] tracking-[3px] text-[#D9A8A0] font-semibold uppercase font-sans">
              ZIR ZANANE
            </span>
          </div>
          <button
            onClick={onClose}
            className="w-11 h-11 -ml-2 flex items-center justify-center text-gray-400 active:text-[#1A1A1A] transition-colors"
            aria-label="بستن منو"
          >
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto overscroll-contain">
          {/* Large search input */}
          <form onSubmit={submitSearch} className="p-5 pb-4" role="search">
            <div className="relative">
              <input
                ref={inputRef}
                type="search"
                inputMode="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="جستجوی محصولات و مقالات..."
                aria-label="جستجو"
                className="w-full border text-[#1A1A1A] text-xs! placeholder:text-xs placeholder:font-light pr-9! pl-5 transition-colors rounded-sm focus-visible:outline-none! focus:outline-none! focus:ring-0! focus:shadow-md! focus:shadow-stone-300! focus-visible:ring-0! focus-visible:border-0!"
              />
              <button
                type="submit"
                className="absolute inset-y-0 right-0 pl-2.5! w-12 flex items-center justify-center text-[#6F6F6F] active:text-[#D9A8A0]"
                aria-label="انجام جستجو"
              >
                <span className="flex h-7 w-7 text-white  items-center justify-center rounded-full bg-[#D9A8A0]">
                  <Search size={15} />
                </span>
              </button>
            </div>
          </form>

          {/* Tabs */}
          <div className="px-5 pb-1">
            <div
              ref={tabListRef}
              role="tablist"
              aria-label="بخش‌های منو"
              className="relative grid grid-cols-2 border-b border-[#ECE7E3]"
            >
              {tabs.map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    ref={tab.id === "categories" ? catTabRef : menuTabRef}
                    role="tab"
                    id={`menu-tab-${tab.id}`}
                    aria-selected={isActive}
                    aria-controls={`menu-panel-${tab.id}`}
                    tabIndex={isActive ? 0 : -1}
                    onClick={() => setActiveTab(tab.id)}
                    className={cn(
                      "py-3 text-center text-xs font-semibold transition-colors duration-200",
                      isActive
                        ? "text-[#1A1A1A]"
                        : "text-[#6F6F6F] active:text-[#1A1A1A]",
                    )}
                  >
                    {tab.label}
                  </button>
                );
              })}
              {/* Sliding active-tab indicator */}
              <span
                aria-hidden="true"
                className="absolute bottom-0 h-[2px] bg-[#D9A8A0] transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)]"
                style={{ left: indicator.left, width: indicator.width }}
              />
            </div>
          </div>

          {/* Categories tab panel */}
          {activeTab === "categories" && (
            <div
              key="categories"
              role="tabpanel"
              id="menu-panel-categories"
              aria-labelledby="menu-tab-categories"
              className="tab-panel-in px-5 py-4"
            >
              <h3 className="text-[11px] font-bold text-[#1A1A1A] tracking-wider border-r-2 border-[#D9A8A0] pr-2 mb-3">
                دسته‌بندی محصولات
              </h3>
              <ul className="space-y-0.5">
                {categories.length === 0 && (
                  <li className="text-[11px] text-gray-400 font-light py-2">
                    در حال بارگذاری...
                  </li>
                )}
                {categories.map((parent) => {
                  const hasChildren = !!parent.children?.length;
                  const isOpen = expanded === parent.id;
                  const regionId = `cat-sub-${parent.id}`;
                  return (
                    <li
                      key={parent.id}
                      className="border-b border-[#ECE7E3]/50"
                    >
                      <div className="flex items-center">
                        <Link
                          href={`/shop?category=${parent.slug}`}
                          onClick={onClose}
                          className="flex-1 py-3 text-xs font-semibold text-[#1A1A1A] active:text-[#D9A8A0] transition-colors"
                        >
                          {parent.name}
                        </Link>
                        {hasChildren && (
                          <button
                            onClick={() =>
                              setExpanded(isOpen ? null : parent.id)
                            }
                            aria-expanded={isOpen}
                            aria-controls={regionId}
                            aria-label={`زیر دسته‌های ${parent.name}`}
                            className="w-10 h-11 flex items-center justify-center text-[#6F6F6F]"
                          >
                            <ChevronDown
                              size={15}
                              className={`transition-transform duration-300 ${
                                isOpen ? "rotate-180 text-[#D9A8A0]" : ""
                              }`}
                            />
                          </button>
                        )}
                      </div>
                      {hasChildren && (
                        <div
                          id={regionId}
                          role="region"
                          aria-label={`زیر دسته‌های ${parent.name}`}
                          className={`grid transition-[grid-template-rows] duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] ${
                            isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                          }`}
                        >
                          <ul className="overflow-hidden">
                            {parent.children!.map((child) => (
                              <li key={child.id}>
                                <Link
                                  href={`/shop?category=${child.slug}`}
                                  onClick={onClose}
                                  className="block py-2.5 pr-3 border-r border-[#ECE7E3] mr-1 text-[11px] font-light text-[#6F6F6F] active:text-[#D9A8A0] transition-colors"
                                >
                                  {child.name}
                                </Link>
                              </li>
                            ))}
                            <li aria-hidden="true" className="h-2" />
                          </ul>
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          )}

          {/* Menu tab panel */}
          {activeTab === "menu" && (
            <div
              key="menu"
              role="tabpanel"
              id="menu-panel-menu"
              aria-labelledby="menu-tab-menu"
              className="tab-panel-in px-5 py-4"
            >
              <h3 className="text-[11px] font-bold text-[#1A1A1A] tracking-wider border-r-2 border-[#D9A8A0] pr-2 mb-3">
                دسترسی سریع
              </h3>
              <ul className="space-y-0.5">
                {navItems.map((item, idx) => (
                  <li
                    key={`${item.href}-${idx}`}
                    className="border-b border-[#ECE7E3]/50"
                  >
                    <Link
                      href={item.href}
                      onClick={onClose}
                      className="flex items-center gap-2.5 py-3 text-xs font-semibold text-[#1A1A1A] active:text-[#D9A8A0] transition-colors"
                    >
                      <span className="text-[#D9A8A0]">{item.icon}</span>
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Footer info */}
        <div className="shrink-0 border-t border-[#ECE7E3] bg-[#FAF8F6] px-5 py-3.5 text-[10px] text-[#6F6F6F] font-light flex items-center justify-between">
          <span>پشتیبانی: 3583442-0922</span>
          <span>ساعات کاری: ۱۰ الی ۱۸</span>
        </div>
      </div>
    </div>
  );
}
