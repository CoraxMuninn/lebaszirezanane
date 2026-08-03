"use client";

import { useShop } from "../ShopContext";
import { formatToman } from "@/lib/formatPrice";

export default function ShopHeader() {
  const { searchQuery, totalProducts, categoryPath, activeCategoryContent } = useShop();

  const isSubcategory = categoryPath.length > 1;
  const activeCategory = categoryPath.length > 0 ? categoryPath[categoryPath.length - 1] : null;
  const parentCategory = categoryPath.length > 1 ? categoryPath[0] : null;

  const h1Title = searchQuery
    ? `نتایج جستجو برای: «${searchQuery}»`
    : activeCategory
      ? isSubcategory && parentCategory
        ? `${activeCategory.name} / ${parentCategory.name} ${activeCategory.name}`
        : activeCategory.name
      : "کتابخانه محصولات";

  const subtitle = activeCategoryContent?.introText
    ? activeCategoryContent.introText
    : activeCategory
      ? isSubcategory && parentCategory
        ? `مشاهده و خرید انواع ${parentCategory.name} ${activeCategory.name} با تضمین اصالت، کیفیت استاندارد و ارسال محرمانه.`
        : `مشاهده و خرید جدیدترین مدل‌های ${activeCategory.name} زنانه با تضمین اصالت و ارسال محرمانه.`
      : "شیک‌ترین، باکیفیت‌ترین و لطیف‌ترین البسه زیر زنانه متناسب با استانداردهای مد روز.";

  return (
    <div className="mb-8 flex flex-col justify-between gap-4 border-b border-[#ECE7E3] pb-6 md:mb-10 md:flex-row md:items-end">
      <div className="min-w-0">
        <h1 className="font-serif text-2xl font-light tracking-wide text-[#1A1A1A] sm:text-3xl">
          {h1Title}
        </h1>
        <p className="mt-2 text-xs font-light text-[#6F6F6F] leading-relaxed max-w-4xl">
          {subtitle}
        </p>
      </div>

      {/* Result count. `aria-live` so screen-reader users hear the new total
          after a filter/search changes the result set, instead of the number
          silently updating. */}
      <p
        aria-live="polite"
        className="sharp-corners w-fit shrink-0 bg-[#1A1A1A] px-3.5 py-1.5 text-xs font-semibold text-white"
      >
        {formatToman(totalProducts)} محصول یافت شد
      </p>
    </div>
  );
}
