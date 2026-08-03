"use client";
import Image from "next/image";

import React, { useState, useEffect, useRef } from "react";
import { useApp } from "@/context/AppContext";
import {
  Search,
  X,
  ShoppingBag,
  BookOpen,
  Clock,
  Flame,
  ArrowLeft,
} from "lucide-react";
import { useRouter } from "next/navigation";
import type { SearchResultArticle, SearchResultProduct } from "@/lib/types";
import { POPULAR_SEARCHES } from "@/lib/searchSuggestions";
import OutOfStockBadge from "@/components/product/OutOfStockBadge";
import { formatToman, formatCount } from "@/lib/formatPrice";

// Quick-search previews stay short; the full set is reachable through the
// "view all" actions (products → /shop?search=…, articles → /search?q=…#articles).
const PRODUCT_PREVIEW_LIMIT = 4;
const ARTICLE_PREVIEW_LIMIT = 3;

export default function SearchModal() {
  const { searchModalOpen, setSearchModalOpen } = useApp();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<{
    products: SearchResultProduct[];
    articles: SearchResultArticle[];
  }>({ products: [], articles: [] });
  const [loading, setLoading] = useState(false);
  const [searchError, setSearchError] = useState("");
  const [retryKey, setRetryKey] = useState(0);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    queueMicrotask(() => {
      try {
        const stored = window.localStorage.getItem("lebaszir_recent_searches");
        const parsed = stored ? (JSON.parse(stored) as unknown) : [];
        if (Array.isArray(parsed)) {
          setRecentSearches(
            [
              ...new Set(
                parsed.filter(
                  (item): item is string => typeof item === "string",
                ),
              ),
            ].slice(0, 5),
          );
        }
      } catch {
        setRecentSearches([]);
      }
    });
  }, []);

  // Focus input on open
  useEffect(() => {
    let focusTimer: ReturnType<typeof setTimeout> | null = null;
    if (searchModalOpen) {
      document.body.style.overflow = "hidden";
      focusTimer = setTimeout(() => inputRef.current?.focus(), 100);
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      if (focusTimer) clearTimeout(focusTimer);
      document.body.style.overflow = "unset";
    };
  }, [searchModalOpen]);

  // Handle escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && searchModalOpen) {
        setSearchModalOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [searchModalOpen, setSearchModalOpen]);

  // Debounced, abortable lookup prevents stale responses during fast typing.
  useEffect(() => {
    const normalizedQuery = query.trim();
    if (normalizedQuery.length < 2) {
      queueMicrotask(() => {
        setLoading(false);
        setSearchError("");
        setResults({ products: [], articles: [] });
      });
      return;
    }

    const controller = new AbortController();
    const delayDebounce = setTimeout(async () => {
      setLoading(true);
      setSearchError("");
      try {
        const response = await fetch(
          `/api/search?q=${encodeURIComponent(normalizedQuery)}`,
          {
            signal: controller.signal,
          },
        );
        const data = (await response.json()) as {
          products?: SearchResultProduct[];
          articles?: SearchResultArticle[];
          error?: string;
        };
        if (!response.ok) throw new Error(data.error || "جست‌وجو ناموفق بود.");
        setResults({
          products: data.products ?? [],
          articles: data.articles ?? [],
        });
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError")
          return;
        setSearchError(
          error instanceof Error ? error.message : "جست‌وجو ناموفق بود.",
        );
        setResults({ products: [], articles: [] });
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }, 300);

    return () => {
      clearTimeout(delayDebounce);
      controller.abort();
    };
  }, [query, retryKey]);

  const handleSearchSubmit = (searchVal: string) => {
    if (!searchVal.trim()) return;

    // Save to recent searches
    const updated = [
      searchVal,
      ...recentSearches.filter((s) => s !== searchVal),
    ].slice(0, 5);
    setRecentSearches(updated);
    localStorage.setItem("lebaszir_recent_searches", JSON.stringify(updated));

    setSearchModalOpen(false);
    // Redirect to a shop page with search query
    router.push(`/shop?search=${encodeURIComponent(searchVal)}`);
  };

  const clearRecentSearches = () => {
    setRecentSearches([]);
    localStorage.removeItem("lebaszir_recent_searches");
  };

  // Close first (restores body scroll), then navigate — same order the result
  // cards have always used.
  const closeAndNavigate = (href: string) => {
    setSearchModalOpen(false);
    router.push(href);
  };

  // Keep Tab cycling inside the dialog (native modal semantics).
  const handlePanelKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "Tab" || !panelRef.current) return;
    const focusable = panelRef.current.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])',
    );
    if (focusable.length === 0) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };

  const trimmedQuery = query.trim();
  const isSearchable = trimmedQuery.length >= 2;
  const previewProducts = results.products.slice(0, PRODUCT_PREVIEW_LIMIT);
  const previewArticles = results.articles.slice(0, ARTICLE_PREVIEW_LIMIT);
  const hasMoreProducts = results.products.length > PRODUCT_PREVIEW_LIMIT;
  const hasMoreArticles = results.articles.length > ARTICLE_PREVIEW_LIMIT;
  const allProductsUrl = `/shop?search=${encodeURIComponent(trimmedQuery)}`;
  const allArticlesUrl = `/search?q=${encodeURIComponent(trimmedQuery)}#articles`;

  if (!searchModalOpen) return null;

  function handleCloseModal() {
    setSearchModalOpen(false);
    setQuery("");
  }

  const productCard = (p: SearchResultProduct) => (
    <li key={p.id}>
      <button
        type="button"
        onClick={() => closeAndNavigate(`/product/${p.slug}`)}
        className="group flex w-full touch-press items-center gap-3.5 px-2 py-2.5 text-right sharp-corners transition-colors hover:bg-[#FAF8F6] focus-visible:bg-[#FAF8F6] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#D9A8A0]"
      >
        <span className="relative block size-14 shrink-0 overflow-hidden bg-[#F1EDEA] sharp-corners sm:size-16">
          <Image
            src={p.image}
            alt={p.title}
            fill
            sizes="64px"
            className="object-cover"
          />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[13px] font-medium text-[#1A1A1A] transition-colors group-hover:text-[#B97970]">
            {p.title}
          </span>
          <span className="mt-0.5 block text-[11px] font-light text-[#6F6F6F]">
            {p.categoryName}
          </span>
          <span className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="flex items-baseline gap-1.5">
              {p.discountPercentage > 0 && (
                <del className="text-[9px] text-gray-400">
                  {formatToman(p.originalPrice)}
                </del>
              )}
              <strong className="text-xs text-[#1A1A1A]">
                {formatToman(p.finalPrice)} تومان
              </strong>
            </span>
            {p.promotionBadge && (
              <span
                className="px-2 py-0.5 text-[8px] font-bold text-white sharp-corners"
                style={{ backgroundColor: p.promotionBadgeColor ?? "#B97970" }}
              >
                {p.promotionBadge}
              </span>
            )}
            {!p.isAvailable && (
              <OutOfStockBadge className="px-2 py-0.5 text-[8px]" />
            )}
          </span>
        </span>
      </button>
    </li>
  );

  const articleCard = (a: SearchResultArticle) => (
    <li key={a.id}>
      <button
        type="button"
        onClick={() => closeAndNavigate(`/blog/${a.slug}`)}
        className="group flex w-full touch-press items-center gap-3.5 px-2 py-2.5 text-right sharp-corners transition-colors hover:bg-[#FAF8F6] focus-visible:bg-[#FAF8F6] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#D9A8A0]"
      >
        <span className="relative block size-14 shrink-0 overflow-hidden bg-[#F1EDEA] sharp-corners sm:size-16">
          <Image
            src={a.image}
            alt={a.title}
            fill
            sizes="64px"
            className="object-cover"
          />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[13px] font-medium text-[#1A1A1A] transition-colors group-hover:text-[#B97970]">
            {a.title}
          </span>
          <span className="mt-1 block text-[11px] font-light leading-relaxed text-[#6F6F6F] line-clamp-2">
            {a.excerpt}
          </span>
        </span>
      </button>
    </li>
  );

  return (
    <div
      className="fixed inset-0 z-50 flex justify-center bg-[#1A1A1A]/70 backdrop-blur-md sm:items-start sm:p-6 md:p-10"
      onMouseDown={(e) => {
        // Backdrop press closes; drags starting inside the panel never do.
        if (e.target === e.currentTarget) setSearchModalOpen(false);
      }}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label="جست‌وجوی محصولات و مقالات"
        dir="rtl"
        onKeyDown={handlePanelKeyDown}
        className="search-panel-in flex h-dvh w-full flex-col overflow-hidden bg-white sharp-corners shadow-2xl sm:mt-10 sm:h-auto sm:max-h-[82dvh] sm:max-w-2xl"
      >
        {/* Header: brand mark + close */}
        <div className="relative flex shrink-0 items-center justify-center border-b border-[#ECE7E3] px-5 py-3.5 sm:px-6">
          <span className="text-sm font-bold uppercase tracking-widest text-[#1A1A1A] font-serif">
            Lebaszirzanane
          </span>
          <button
            onClick={handleCloseModal}
            className="absolute left-2 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center text-gray-400 transition-colors hover:text-black focus-visible:outline-2 focus-visible:outline-[#D9A8A0]"
            aria-label="بستن پنجره جست‌وجو"
          >
            <X size={22} />
          </button>
        </div>

        {/* Search input — visually pinned above the scrollable results. */}
        <div className="shrink-0  border-[var(--field-border)] px-5 transition-colors focus-within:border-[var(--field-focus-border)] motion-reduce:transition-none sm:px-6">
          <div className="flex items-center gap-1.5 py-3.5 sm:py-4">
            <Search
              size={22}
              className="shrink-0 text-[#6F6F6F]"
              aria-hidden="true"
            />
            <input
              ref={inputRef}
              type="search"
              maxLength={100}
              aria-label="جست‌وجوی محصولات و مقالات"
              autoComplete="off"
              placeholder="نام محصول یا عنوان مقاله را بنویسید..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  handleSearchSubmit(query);
                }
              }}
              className="w-full flex-1 appearance-none border-none bg-transparent text-[#1A1A1A] font-light  [&::-webkit-search-cancel-button]:appearance-none [&::-webkit-search-decoration]:appearance-none rounded-sm focus-visible:outline-none! focus:outline-none! focus:ring-0! focus:shadow-md! focus:shadow-stone-300! focus-visible:ring-0! focus-visible:border-0!"
              dir="rtl"
            />
            {query && (
              <button
                onClick={() => setQuery("")}
                className="shrink-0 p-1 text-gray-400 transition-colors hover:text-black focus-visible:outline-2 focus-visible:outline-[#D9A8A0]"
              >
                <X size={17} />
                <span className="sr-only">پاک کردن عبارت جست‌وجو</span>
              </button>
            )}
          </div>
        </div>

        {/* Results / discovery — the only scrollable region inside the dialog. */}
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 py-4 sm:px-4">
          {loading && (
            <div
              className="space-y-1.5"
              role="status"
              aria-label="در حال جست‌وجو"
            >
              {Array.from({ length: 3 }).map((_, index) => (
                <div
                  key={index}
                  className="flex animate-pulse items-center gap-3.5 px-2 py-2.5"
                >
                  <div className="size-14 shrink-0 bg-[#F1EDEA] sm:size-16" />
                  <div className="flex-1 space-y-2.5">
                    <div className="h-3 w-2/3 bg-[#F1EDEA]" />
                    <div className="h-2.5 w-1/3 bg-[#F5F2F0]" />
                  </div>
                </div>
              ))}
            </div>
          )}

          {!loading && searchError && (
            <div
              className="border border-red-200 bg-red-50 p-5 text-center sharp-corners"
              role="alert"
            >
              <p className="text-xs font-semibold text-red-700">
                {searchError}
              </p>
              <button
                type="button"
                onClick={() => setRetryKey((current) => current + 1)}
                className="mt-3 border border-red-200 bg-white px-4 py-2 text-[10px] font-semibold text-red-700 sharp-corners transition-colors hover:bg-red-100/60 focus-visible:outline-2 focus-visible:outline-red-300"
              >
                تلاش دوباره
              </button>
            </div>
          )}

          {!loading && !searchError && isSearchable && (
            <div className="space-y-7">
              {/* Product results */}
              {previewProducts.length > 0 && (
                <section aria-labelledby="search-modal-products">
                  <div className="mb-2 flex items-center justify-between gap-3 border-b border-[#ECE7E3] px-2 pb-2">
                    <h3
                      id="search-modal-products"
                      className="flex items-center gap-2 text-xs font-bold text-[#1A1A1A]"
                    >
                      <ShoppingBag
                        size={15}
                        className="text-[#D9A8A0]"
                        aria-hidden="true"
                      />
                      محصولات
                      <span className="border border-[#ECE7E3] bg-[#FAF8F6] px-1.5 py-px text-[10px] font-semibold text-[#6F6F6F] sharp-corners">
                        {formatCount(results.products.length)}
                      </span>
                    </h3>
                    {hasMoreProducts && (
                      <button
                        type="button"
                        onClick={() => closeAndNavigate(allProductsUrl)}
                        aria-label={`مشاهده همه محصولات برای «${trimmedQuery}»`}
                        className="group inline-flex items-center gap-1 text-[11px] font-semibold text-[#6F6F6F] transition-colors hover:text-[#B97970] focus-visible:text-[#B97970] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D9A8A0]"
                      >
                        مشاهده همه محصولات
                        <ArrowLeft
                          size={12}
                          aria-hidden="true"
                          className="transition-transform group-hover:-translate-x-0.5"
                        />
                      </button>
                    )}
                  </div>
                  <ul className="space-y-0.5">
                    {previewProducts.map(productCard)}
                  </ul>
                </section>
              )}

              {/* Article results */}
              {previewArticles.length > 0 && (
                <section aria-labelledby="search-modal-articles">
                  <div className="mb-2 flex items-center justify-between gap-3 border-b border-[#ECE7E3] px-2 pb-2">
                    <h3
                      id="search-modal-articles"
                      className="flex items-center gap-2 text-xs font-bold text-[#1A1A1A]"
                    >
                      <BookOpen
                        size={15}
                        className="text-[#D9A8A0]"
                        aria-hidden="true"
                      />
                      مقالات مجله
                      <span className="border border-[#ECE7E3] bg-[#FAF8F6] px-1.5 py-px text-[10px] font-semibold text-[#6F6F6F] sharp-corners">
                        {formatCount(results.articles.length)}
                      </span>
                    </h3>
                    {hasMoreArticles && (
                      <button
                        type="button"
                        onClick={() => closeAndNavigate(allArticlesUrl)}
                        aria-label={`مشاهده همه مقالات برای «${trimmedQuery}»`}
                        className="group inline-flex items-center gap-1 text-[11px] font-semibold text-[#6F6F6F] transition-colors hover:text-[#B97970] focus-visible:text-[#B97970] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D9A8A0]"
                      >
                        مشاهده همه مقالات
                        <ArrowLeft
                          size={12}
                          aria-hidden="true"
                          className="transition-transform group-hover:-translate-x-0.5"
                        />
                      </button>
                    )}
                  </div>
                  <ul className="space-y-0.5">
                    {previewArticles.map(articleCard)}
                  </ul>
                </section>
              )}

              {results.products.length === 0 &&
                results.articles.length === 0 && (
                  <div className="border border-dashed border-[#E5DFDB] bg-[#FAF8F6] px-5 py-10 text-center text-gray-500 sharp-corners">
                    <Search
                      size={28}
                      className="mx-auto mb-3 text-[#D9A8A0]"
                      aria-hidden="true"
                    />
                    <p className="text-sm font-semibold text-[#1A1A1A]">
                      نتیجه‌ای برای «{trimmedQuery}» پیدا نشد
                    </p>
                    <p className="mt-2 text-xs font-light text-gray-400">
                      املای عبارت را بررسی کنید یا همه محصولات را ببینید.
                    </p>
                    <button
                      type="button"
                      onClick={() => handleSearchSubmit(query)}
                      className="mt-4 bg-[#1A1A1A] px-5 py-2.5 text-[10px] font-semibold text-white sharp-corners transition-colors hover:bg-[#B97970] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B97970]"
                    >
                      جست‌وجوی کامل در فروشگاه
                    </button>
                  </div>
                )}
            </div>
          )}

          {!loading && !searchError && trimmedQuery.length === 1 && (
            <div className="py-12 text-center text-gray-400">
              <Search
                size={40}
                className="mx-auto text-gray-200 mb-3"
                aria-hidden="true"
              />
              <p className="text-xs">
                حداقل ۲ حرف برای شروع جستجوی هوشمند تایپ کنید.
              </p>
            </div>
          )}

          {/* Idle discovery — recents + popular, available on every breakpoint. */}
          {!loading && !searchError && trimmedQuery.length === 0 && (
            <div className="space-y-7 px-2">
              <section aria-labelledby="search-modal-recent">
                <div className="mb-3 flex items-center justify-between gap-3 border-b border-[#ECE7E3] pb-2">
                  <h3
                    id="search-modal-recent"
                    className="flex items-center gap-2 text-xs font-bold text-[#1A1A1A]"
                  >
                    <Clock
                      size={15}
                      className="text-[#6F6F6F]"
                      aria-hidden="true"
                    />
                    جستجوهای اخیر
                  </h3>
                  {recentSearches.length > 0 && (
                    <button
                      onClick={clearRecentSearches}
                      className="text-[11px] text-gray-400 transition-colors hover:text-red-500 focus-visible:text-red-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D9A8A0]"
                    >
                      پاک کردن
                    </button>
                  )}
                </div>
                {recentSearches.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {recentSearches.map((s) => (
                      <button
                        key={s}
                        onClick={() => {
                          setQuery(s);
                          handleSearchSubmit(s);
                        }}
                        className="touch-press border border-[#ECE7E3] bg-[#FAF8F6] px-3 py-1.5 text-xs text-[#1A1A1A] sharp-corners transition-colors hover:border-[#D9A8A0] focus-visible:outline-2 focus-visible:outline-[#D9A8A0]"
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                ) : (
                  <p className="text-[11px] font-light text-gray-400">
                    تاریخچه جستجویی یافت نشد.
                  </p>
                )}
              </section>

              <section aria-labelledby="search-modal-popular">
                <h3
                  id="search-modal-popular"
                  className="mb-3 flex items-center gap-2 border-b border-[#ECE7E3] pb-2 text-xs font-bold text-[#1A1A1A]"
                >
                  <Flame
                    size={15}
                    className="text-[#D9A8A0]"
                    aria-hidden="true"
                  />
                  بیشترین جستجوها
                </h3>
                <div className="flex flex-wrap gap-2">
                  {POPULAR_SEARCHES.map((s) => (
                    <button
                      key={s}
                      onClick={() => {
                        setQuery(s);
                        handleSearchSubmit(s);
                      }}
                      className="touch-press inline-flex items-center gap-1.5 border border-[#ECE7E3] bg-white px-3 py-1.5 text-xs text-[#6F6F6F] sharp-corners transition-colors hover:border-[#D9A8A0] hover:text-[#1A1A1A] focus-visible:outline-2 focus-visible:outline-[#D9A8A0]"
                    >
                      <Search
                        size={11}
                        aria-hidden="true"
                        className="text-gray-300"
                      />
                      {s}
                    </button>
                  ))}
                </div>
              </section>
            </div>
          )}
        </div>

        {/* Keyboard hints (desktop) */}
        <div className="hidden shrink-0 items-center justify-between border-t border-[#ECE7E3] bg-[#FAF8F6]/70 px-5 py-2.5 sm:flex">
          <span className="flex items-center gap-1.5 text-[10px] font-light text-gray-400">
            <kbd className="border border-[#E5DFDB] bg-white px-1.5 py-0.5 text-[9px] font-semibold text-[#6F6F6F] sharp-corners">
              Enter
            </kbd>
            جست‌وجوی کامل در فروشگاه
          </span>
          <span className="flex items-center gap-1.5 text-[10px] font-light text-gray-400">
            <kbd className="border border-[#E5DFDB] bg-white px-1.5 py-0.5 text-[9px] font-semibold text-[#6F6F6F] sharp-corners">
              Esc
            </kbd>
            بستن
          </span>
        </div>
      </div>
    </div>
  );
}
