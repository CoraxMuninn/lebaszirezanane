"use client";

import Link from "next/link";
import ProductReviews from "@/components/reviews/ProductReviews";
import { useProduct } from "../ProductContext";
import {
  PRODUCT_DETAIL_TABS,
  type ProductDetailTabId,
} from "../utils";
import { sanitizeArticleHtml } from "@/lib/articles";
import { getCategoryDisplayName } from "@/lib/categoryPath";
import { REGISTERED_CORNERSTONE_ARTICLES } from "@/lib/articleRegistry";

export default function ProductDetailTabs() {
  const {
    product,
    variants,
    reviews,
    reviewSummary,
    currentUserId,
    isAuthenticated,
    activeTab,
    setActiveTab,
    setReviewState,
  } = useProduct();

  const availableSizesList = Array.from(
    new Set(variants.flatMap((v) => v.sizes.map((s) => s.size))),
  ).sort();

  const relatedArticle = product.category?.slug
    ? REGISTERED_CORNERSTONE_ARTICLES.find(
        (a) => a.categorySlug === product.category?.slug,
      )
    : null;

  return (
    <div className="lg:col-span-8 border border-[#ECE7E3] sharp-corners overflow-hidden shadow-sm">
      {/* Tab Headers */}
      <div className="bg-[#FAF8F6] border-b border-[#ECE7E3] flex justify-start">
        {PRODUCT_DETAIL_TABS.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 sm:px-6 lg:px-8 py-3 lg:py-4 text-xs font-bold transition-all cursor-pointer border-b-2 ${
              activeTab === tab.id
                ? "border-[#D9A8A0] text-[#D9A8A0] bg-white"
                : "border-transparent text-[#6F6F6F] hover:text-[#1A1A1A]"
            }`}
          >
            {getTabLabel(tab.id, tab.label, reviews.length)}
          </button>
        ))}
      </div>

      {/* Tab Content Panels with Bullet Checkmarks (as shown in reference image!) */}
      <div className="p-4 sm:p-6 lg:p-8 bg-white text-xs sm:text-sm font-light leading-relaxed text-right text-[#1A1A1A]">
        {activeTab === "description" && (
          <div className="space-y-3 lg:space-y-4">
            {product.description && product.description.trim() ? (
              <div
                className="article-rich-text text-xs sm:text-sm font-light leading-relaxed text-right text-[#1A1A1A]"
                dangerouslySetInnerHTML={{
                  __html: sanitizeArticleHtml(product.description),
                }}
              />
            ) : (
              <div className="py-8 text-center text-xs sm:text-sm text-[#6F6F6F] font-light">
                <p>توضیحات محصول وارد نشده است.</p>
              </div>
            )}
          </div>
        )}

        {activeTab === "specs" && (
          <div className="space-y-6">
            <h3 className="text-sm sm:text-base font-serif font-light text-[#1A1A1A] border-b border-[#ECE7E3] pb-3">
              مشخصات فنی و اطلاعات فروشگاه
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs sm:text-sm">
              <div className="bg-[#FAF8F6] border border-[#ECE7E3] p-4 sharp-corners flex justify-between">
                <span className="text-gray-500">نوع محصول:</span>
                <strong className="text-[#1A1A1A]">
                  {product.category ? getCategoryDisplayName(product.category) : "بدون دسته"}
                </strong>
              </div>

              {variants.length > 0 && (
                <div className="bg-[#FAF8F6] border border-[#ECE7E3] p-4 sharp-corners flex justify-between">
                  <span className="text-gray-500">رنگ‌های موجود:</span>
                  <strong className="text-[#1A1A1A]">
                    {variants.map((v) => v.colorName).join("، ")}
                  </strong>
                </div>
              )}

              {availableSizesList.length > 0 && (
                <div className="bg-[#FAF8F6] border border-[#ECE7E3] p-4 sharp-corners flex justify-between">
                  <span className="text-gray-500">سایزهای موجود:</span>
                  <strong className="text-[#1A1A1A]">
                    {availableSizesList.join("، ")}
                  </strong>
                </div>
              )}

              <div className="bg-[#FAF8F6] border border-[#ECE7E3] p-4 sharp-corners flex justify-between">
                <span className="text-gray-500">ارسال و بسته‌بندی:</span>
                <strong className="text-[#1A1A1A]">
                  ارسال سریع از تهران (بسته‌بندی کاملاً محرمانه)
                </strong>
              </div>
            </div>

            <div className="border-t border-[#ECE7E3] pt-6 space-y-4">
              <h4 className="text-xs sm:text-sm font-bold text-[#1A1A1A]">
                راهنمای مراقبت و شستشوی لباس زیر:
              </h4>
              <ul className="list-disc list-inside space-y-2 text-xs sm:text-sm text-[#6F6F6F] leading-[2]">
                <li>
                  برای ماندگاری بهتر بافت پارچه و کاپ، شستشو با دست و آب ولرم (حدود ۳۰ درجه سانتی‌گراد) توصیه می‌شود.
                </li>
                <li>
                  در صورت شستشو با ماشین لباسشویی، حتماً محصول را درون کیسه شستشوی مخصوص قرار دهید تا از کشیدگی و دفرمه شدن جلوگیری شود.
                </li>
                <li>
                  از شوینده‌های ملایم استفاده کرده و از مصرف مواد سفیدکننده یا خشک‌کن حرارتی خودداری فرمایید.
                </li>
              </ul>
            </div>

            <div className="border-t border-[#ECE7E3] pt-6 flex items-center justify-between bg-white border p-4 sharp-corners">
              <div>
                <span className="text-xs font-bold text-[#1A1A1A] block mb-1">
                  راهنمای انتخاب دقیق سایز
                </span>
                <p className="text-xs text-[#6F6F6F]">
                  برای اطمینان از انتخاب سایز صحیح و راهنمای اندازه‌گیری، به صفحه جدول سایزبندی مراجعه کنید.
                </p>
              </div>
              <Link
                href="/size-guide"
                className="text-xs bg-[#1A1A1A] text-white px-4 py-2 sharp-corners hover:bg-[#D9A8A0] transition-colors shrink-0"
              >
                مشاهده راهنمای سایز
              </Link>
            </div>

            {relatedArticle && (
              <div className="border-t border-[#ECE7E3] pt-6 flex items-center justify-between bg-white border p-4 sharp-corners">
                <div>
                  <span className="text-xs font-bold text-[#1A1A1A] block mb-1">
                    راهنمای تخصصی و مجله مد
                  </span>
                  <p className="text-xs text-[#6F6F6F]">
                    برای مطالعه راهنمای جامع خرید و نکات استایلینگ {getCategoryDisplayName(product.category)}, مقاله تخصصی ما را در مجله مد بخوانید.
                  </p>
                </div>
                <Link
                  href={`/blog/${relatedArticle.slug}`}
                  className="text-xs border border-[#1A1A1A] text-[#1A1A1A] px-4 py-2 sharp-corners hover:bg-[#1A1A1A] hover:text-white transition-colors shrink-0"
                >
                  مطالعه مقاله تخصصی
                </Link>
              </div>
            )}
          </div>
        )}

        {activeTab === "reviews" && (
          <ProductReviews
            productId={product.id}
            initialReviews={reviews}
            initialSummary={reviewSummary}
            currentUserId={currentUserId}
            isAuthenticated={isAuthenticated}
            onReviewsChange={setReviewState}
          />
        )}
      </div>
    </div>
  );
}

function getTabLabel(
  id: ProductDetailTabId,
  label: string,
  reviewsCount: number,
): string {
  return id === "reviews" ? `${label} (${reviewsCount})` : label;
}
