import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, Search, ShoppingBag, BookOpen, SlidersHorizontal, Flame, ArrowDown } from "lucide-react";
import { searchStore } from "@/lib/search";
import { POPULAR_SEARCHES } from "@/lib/searchSuggestions";
import { serializeJsonLd } from "@/lib/articles";
import { SITE_CONFIG, absoluteSiteUrl } from "@/lib/siteConfig";
import SearchProductCard from "./components/SearchProductCard";
import SearchArticleCard from "./components/SearchArticleCard";
import { formatToman, formatCount } from "@/lib/formatPrice";

interface PageProps {
  searchParams: Promise<{ q?: string }>;
}

export async function generateMetadata({ searchParams }: PageProps): Promise<Metadata> {
  const params = await searchParams;
  const query = (params.q ?? "").trim().slice(0, 100);
  return {
    title: query
      ? `نتایج جست‌وجو برای «${query}» | Lebaszirzanane`
      : "جست‌وجو در فروشگاه | Lebaszirzanane",
    description: query
      ? `نتایج جست‌وجوی «${query}»؛ محصولات و مقالات مرتبط را در فروشگاه لباس زیر زنانه مشاهده کنید.`
      : "جست‌وجو در محصولات و مقالات مجله فروشگاه لباس زیر زنانه باکیفیت؛ سریع و دقیق.",
    alternates: { canonical: absoluteSiteUrl("/search") },
    // Search result pages are personalized, low-value duplicates of listing
    // pages — same policy the store applies to filtered shop views.
    robots: { index: false, follow: true },
  };
}

/** Popular-term chips rendered in idle / no-results states (plain GET links,
 * so they work with no client-side JS). */
function SuggestionChips() {
  return (
    <div className="mt-6 flex flex-col items-center gap-3">
      <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#6F6F6F]">
        <Flame size={13} className="text-[#D9A8A0]" aria-hidden="true" />
        جست‌وجوهای پرطرفدار:
      </p>
      <div className="flex flex-wrap items-center justify-center gap-2">
        {POPULAR_SEARCHES.map((term) => (
          <Link
            key={term}
            href={`/search?q=${encodeURIComponent(term)}`}
            className="border border-[#ECE7E3] bg-white px-3.5 py-2 text-xs text-[#1A1A1A] sharp-corners transition-colors hover:border-[#D9A8A0] hover:text-[#B97970]"
          >
            {term}
          </Link>
        ))}
      </div>
    </div>
  );
}

/**
 * Unified full search results (`/search?q=…`). Server-rendered so the query
 * lives in the URL and survives navigation and refresh; data comes from the
 * shared `searchStore` used by `/api/search`, so ranking and promotion
 * pricing match the quick-search modal exactly.
 */
export default async function SearchResultsPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const query = (params.q ?? "").trim().slice(0, 100);
  const isSearchable = query.length >= 2;

  // The same guardrail limits as the quick-search flow; page shows every ranked
  // candidate (the shared CANDIDATE_LIMIT caps the underlying dataset).
  const { products, articles } = isSearchable
    ? await searchStore(query, { productLimit: 30, articleLimit: 20 })
    : { products: [], articles: [] };

  const totalResults = products.length + articles.length;
  const hasBothSections = products.length > 0 && articles.length > 0;

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      { "@type": "ListItem", "position": 1, "name": "خانه", "item": SITE_CONFIG.url },
      { "@type": "ListItem", "position": 2, "name": "نتایج جست‌وجو", "item": absoluteSiteUrl("/search") },
    ],
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-10 text-right" dir="rtl">
      {/* BreadcrumbList structured data — same pattern as the store's detail pages. */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbSchema) }}
      />

      {/* Breadcrumbs */}
      <nav aria-label="breadcrumb" className="flex items-center gap-1.5 text-xs text-[#6F6F6F] mb-6 font-light">
        <Link href="/" className="hover:text-[#D9A8A0] transition-colors">خانه</Link>
        <ChevronRight size={12} className="rotate-180 text-gray-300" aria-hidden="true" />
        <span className="text-[#1A1A1A]">نتایج جست‌وجو</span>
      </nav>

      {/* Page header */}
      <header className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#ECE7E3] pb-6">
        <div className="min-w-0">
          <h1 className="text-2xl sm:text-3xl font-light text-[#1A1A1A] font-serif tracking-wide break-words">
            {query ? (
              <>نتایج جست‌وجو برای: <span className="font-medium">«{query}»</span></>
            ) : (
              "جست‌وجو در فروشگاه"
            )}
          </h1>
          <p className="text-xs text-[#6F6F6F] mt-2 font-light">
            نتایج کامل در محصولات و مقالات مجله، مرتب‌شده بر اساس میزان ارتباط.
          </p>
        </div>
        {isSearchable && totalResults > 0 && (
          <span className="text-xs text-white bg-[#1A1A1A] px-3.5 py-1.5 sharp-corners font-semibold w-fit shrink-0">
            {formatToman(totalResults)} نتیجه یافت شد
          </span>
        )}
      </header>

      {/* Refine form — a plain GET form keeps the query in the URL without any client JS. */}
      <form action="/search" method="get" role="search" className="mb-8 flex flex-col sm:flex-row gap-3">
        <label htmlFor="search-page-input" className="sr-only">جست‌وجوی مجدد در فروشگاه</label>
        <input
          id="search-page-input"
          type="search"
          name="q"
          defaultValue={query}
          maxLength={100}
          autoComplete="off"
          placeholder="عبارت دیگری جست‌وجو کنید..."
          className="flex-1 appearance-none border bg-white text-[#1A1A1A] font-light sharp-corners transition-colors [&::-webkit-search-cancel-button]:appearance-none" />
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-2 bg-[#1A1A1A] px-7 py-3 text-xs font-semibold text-white sharp-corners transition-colors hover:bg-[#B97970]"
        >
          <Search size={14} aria-hidden="true" />
          جست‌وجو
        </button>
      </form>

      {/* Quick anchors when both result families are present */}
      {isSearchable && hasBothSections && (
        <div className="mb-10 flex flex-wrap items-center gap-2 text-[11px]">
          <span className="inline-flex items-center gap-1 text-[#6F6F6F] font-light">
            <ArrowDown size={12} aria-hidden="true" className="text-[#D9A8A0]" />
            پرش سریع:
          </span>
          <a
            href="#products"
            className="border border-[#ECE7E3] bg-[#FAF8F6] px-3 py-1.5 font-semibold text-[#1A1A1A] sharp-corners transition-colors hover:border-[#D9A8A0]"
          >
            محصولات ({formatCount(products.length)})
          </a>
          <a
            href="#articles"
            className="border border-[#ECE7E3] bg-[#FAF8F6] px-3 py-1.5 font-semibold text-[#1A1A1A] sharp-corners transition-colors hover:border-[#D9A8A0]"
          >
            مقالات مجله ({formatCount(articles.length)})
          </a>
        </div>
      )}

      {!isSearchable && (
        <div className="border border-dashed border-[#E5DFDB] bg-[#FAF8F6] px-5 py-14 sm:py-16 text-center text-gray-500 sharp-corners">
          <Search size={40} className="mx-auto text-gray-200 mb-4" aria-hidden="true" />
          <h2 className="text-base font-semibold text-[#1A1A1A]">برای مشاهده نتایج، حداقل ۲ حرف تایپ کنید</h2>
          <p className="mt-2 text-xs text-gray-400 font-light">نام محصول یا عنوان مقاله مورد نظر را در کادر بالا وارد کنید.</p>
          <SuggestionChips />
        </div>
      )}

      {isSearchable && totalResults === 0 && (
        <div className="border border-dashed border-[#E5DFDB] bg-[#FAF8F6] px-5 py-14 sm:py-16 text-center text-gray-500 sharp-corners">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-white border border-[#ECE7E3] mb-5 sharp-corners">
            <Search size={26} className="text-[#D9A8A0]" aria-hidden="true" />
          </div>
          <h2 className="text-lg font-light text-[#1A1A1A] font-serif">نتیجه‌ای برای «{query}» پیدا نشد</h2>
          <p className="mt-2 text-xs text-gray-400 font-light max-w-md mx-auto leading-relaxed">
            املای عبارت را بررسی کنید، از کلمات عمومی‌تر استفاده کنید یا یکی از جست‌وجوهای پرطرفدار زیر را امتحان کنید.
          </p>
          <SuggestionChips />
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3 border-t border-[#ECE7E3]/70 pt-6">
            <Link
              href="/shop"
              className="bg-[#1A1A1A] px-5 py-2.5 text-[10px] font-semibold text-white sharp-corners transition-colors hover:bg-[#B97970]"
            >
              مشاهده همه محصولات
            </Link>
            <Link
              href="/blog"
              className="border border-[#ECE7E3] bg-white px-5 py-2.5 text-[10px] font-semibold text-[#1A1A1A] sharp-corners transition-colors hover:border-[#D9A8A0]"
            >
              بازدید از مجله
            </Link>
          </div>
        </div>
      )}

      {isSearchable && totalResults > 0 && (
        <div className="space-y-12 md:space-y-16">
          {/* Product results */}
          {products.length > 0 && (
            <section id="products" aria-labelledby="search-products-heading" className="scroll-mt-24">
              <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-[#ECE7E3] pb-3">
                <h2
                  id="search-products-heading"
                  className="font-bold text-base text-[#1A1A1A] flex items-center gap-2 font-serif"
                >
                  <ShoppingBag size={17} className="text-[#D9A8A0]" aria-hidden="true" />
                  محصولات
                  <span className="text-[10px] font-semibold text-[#6F6F6F] bg-[#FAF8F6] border border-[#ECE7E3] px-2 py-0.5 sharp-corners">
                    {formatCount(products.length)}
                  </span>
                </h2>
                <Link
                  href={`/shop?search=${encodeURIComponent(query)}`}
                  className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#6F6F6F] transition-colors hover:text-[#B97970]"
                >
                  <SlidersHorizontal size={12} aria-hidden="true" />
                  مرور با فیلترهای فروشگاه
                </Link>
              </div>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4 lg:gap-6">
                {products.map((product, index) => (
                  <SearchProductCard key={product.id} product={product} priority={index < 4} />
                ))}
              </div>
            </section>
          )}

          {/* Article results — anchored so the modal's "مشاهده همه مقالات" lands here. */}
          {articles.length > 0 && (
            <section id="articles" aria-labelledby="search-articles-heading" className="scroll-mt-24">
              <div className="mb-6 flex items-center justify-between gap-3 border-b border-[#ECE7E3] pb-3">
                <h2
                  id="search-articles-heading"
                  className="font-bold text-base text-[#1A1A1A] flex items-center gap-2 font-serif"
                >
                  <BookOpen size={17} className="text-[#D9A8A0]" aria-hidden="true" />
                  مقالات مجله
                  <span className="text-[10px] font-semibold text-[#6F6F6F] bg-[#FAF8F6] border border-[#ECE7E3] px-2 py-0.5 sharp-corners">
                    {formatCount(articles.length)}
                  </span>
                </h2>
              </div>
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
                {articles.map((article) => (
                  <SearchArticleCard key={article.id} article={article} />
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
