import React from "react";
import type { Metadata } from "next";
import ShopPage from "../page";
import { prisma } from "@/lib/prisma";
import { absoluteSiteUrl, SITE_CONFIG } from "@/lib/siteConfig";
import { getCategoryTitleFragment } from "@/lib/categoryPath";
import { getCategorySeoContent } from "@/lib/categorySeoQueries";

interface CategorySlugProps {
  params: Promise<{
    categorySlug: string;
  }>;
}

export async function generateMetadata({ params }: CategorySlugProps): Promise<Metadata> {
  const { categorySlug } = await params;
  const category = await prisma.category.findUnique({
    where: { slug: categorySlug },
    include: { parent: true },
  });
  if (!category) return { robots: { index: false, follow: false } };

  const content = await getCategorySeoContent(categorySlug);
  const titleFragment = getCategoryTitleFragment(category);

  const title = content ? content.metaTitle : `${titleFragment} | فروشگاه لباس زیر زنانه`;
  const description = content
    ? content.metaDescription
    : category.parent
      ? `خرید ${category.parent.name} ${category.name} زنانه؛ جدیدترین محصولات ${category.parent.name} ${category.name} با تضمین کیفیت و ارسال محرمانه.`
      : `خرید ${category.name} زنانه؛ جدیدترین محصولات ${category.name} با تضمین کیفیت و ارسال محرمانه.`;
  const canonical = absoluteSiteUrl(`/shop/${category.slug}`);

  return {
    title,
    description,
    alternates: { canonical },
    openGraph: {
      type: "website",
      locale: SITE_CONFIG.locale,
      title,
      description,
      url: canonical,
    },
  };
}

export default async function CategoryShopPage({ params }: CategorySlugProps) {
  const resolvedParams = await params;
  const categorySlug = resolvedParams.categorySlug;

  // Render the ShopPage directly, pre-injecting the categorySlug as category param
  const mockSearchParams = Promise.resolve({
    category: categorySlug,
  });

  return <ShopPage searchParams={mockSearchParams} />;
}
