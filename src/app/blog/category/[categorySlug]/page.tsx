import { Article, Category } from "@/generated/prisma/client";
import React from "react";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatIranDate } from "@/lib/formatDate";
import { ChevronRight, BookOpen } from "lucide-react";
import { notFound } from "next/navigation";
import Image from "next/image";
import { absoluteSiteUrl, SITE_CONFIG } from "@/lib/siteConfig";
import { serializeJsonLd } from "@/lib/articles";
import { getArticlesByCategorySlug } from "@/lib/articleQueries";

interface CategoryBlogProps {
  params: Promise<{
    categorySlug: string;
  }>;
}

const BLOG_CATEGORY_OG_IMAGES: Record<string, string> = {
  bras: "/images/categories/bras.jpg",
  panties: "/images/categories/panties.jpg",
  "lingerie-sets": "/images/categories/lingerie-sets.jpg",
  sleepwear: "/images/categories/sleepwear.jpg",
  "bodysuits-hosiery": "/images/categories/bodysuits-hosiery.jpg",
  sportswear: "/images/categories/sportswear.jpg",
  accessories: "/images/categories/accessories.jpg",
};

function getBlogCategoryOgImage(slug: string): string {
  const relPath = BLOG_CATEGORY_OG_IMAGES[slug] || "/images/bra-luxury.jpg";
  return absoluteSiteUrl(relPath);
}

export async function generateMetadata({ params }: CategoryBlogProps) {
  const resolvedParams = await params;
  const category = await prisma.category.findUnique({
    where: { slug: resolvedParams.categorySlug },
  });

  if (!category) return {};

  const title = `مقالات و راهنمای خرید ${category.name} - لباس زیر زنانه Lebaszirzanane`;
  const description = `مجموعه مقالات تخصصی، بهداشتی و استایلینگ در حوزه انتخاب و خرید انواع ${category.name} زنانه و استاندارد.`;
  const ogImageUrl = getBlogCategoryOgImage(category.slug);
  const canonical = absoluteSiteUrl(`/blog/category/${category.slug}`);

  return {
    title,
    description,
    alternates: { canonical },
    openGraph: {
      type: "website",
      locale: SITE_CONFIG.locale,
      siteName: SITE_CONFIG.name,
      title,
      description,
      url: canonical,
      images: [
        {
          url: ogImageUrl,
          alt: `دانشنامه و مقالات تخصصی ${category.name}`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImageUrl],
    },
  };
}

export default async function CategoryBlogPage({ params }: CategoryBlogProps) {
  const resolvedParams = await params;
  const categorySlug = resolvedParams.categorySlug;

  // Find the category
  const category = await prisma.category.findUnique({
    where: { slug: categorySlug },
  });

  if (!category) {
    notFound();
  }

  // Fetch articles belonging to this category (DB + Cornerstone Registry)
  const articles: (Article & { category: { name: string } | null })[] = await getArticlesByCategorySlug(categorySlug);

  // Fetch all parent categories for sidebar/nav
  const categories = await prisma.category.findMany({
    where: { parentId: null },
    orderBy: { sortOrder: "asc" },
  });

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "خانه", item: SITE_CONFIG.url },
      { "@type": "ListItem", position: 2, name: "مجله مد", item: absoluteSiteUrl("/blog") },
      {
        "@type": "ListItem",
        position: 3,
        name: `مقالات ${category.name}`,
        item: absoluteSiteUrl(`/blog/category/${category.slug}`),
      },
    ],
  };

  const itemListSchema = {
    "@type": "ItemList",
    itemListElement: articles.map((art, index) => ({
      "@type": "ListItem",
      position: index + 1,
      url: absoluteSiteUrl(`/blog/${art.slug}`),
      name: art.title,
    })),
  };

  const collectionSchema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: `دانشنامه تخصصی: ${category.name}`,
    description: `مطالعه مقالات گلچین‌شده و علمی مرتبط با ${category.name}؛ نوشته شده توسط متخصصین لباس خواب و بهداشت پوست زنانه.`,
    url: absoluteSiteUrl(`/blog/category/${category.slug}`),
    mainEntity: itemListSchema,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(collectionSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbSchema) }}
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 text-right" dir="rtl">
      
      {/* Breadcrumbs */}
      <div className="flex items-center gap-1.5 text-xs text-[#6F6F6F] mb-6 font-light">
        <Link href="/" className="hover:text-[#D9A8A0] transition-colors">خانه</Link>
        <ChevronRight size={12} className="rotate-180 text-gray-300" />
        <Link href="/blog" className="hover:text-[#D9A8A0] transition-colors">مجله مد</Link>
        <ChevronRight size={12} className="rotate-180 text-gray-300" />
        <span className="text-[#1A1A1A]">مقالات {category.name}</span>
      </div>

      {/* Page Title */}
      <div className="mb-12 border-b border-[#ECE7E3] pb-6">
        <span className="text-xs text-[#D9A8A0] tracking-widest font-semibold uppercase block">THE EDITORIAL</span>
        <h1 className="text-3xl font-light text-[#1A1A1A] mt-2 font-serif">دانشنامه تخصصی: {category.name}</h1>
        <p className="text-xs text-[#6F6F6F] mt-2 font-light">
          مطالعه مقالات گلچین‌شده و علمی مرتبط با {category.name}؛ نوشته شده توسط متخصصین لباس خواب و بهداشت پوست زنانه.
        </p>
      </div>

      {/* Category Badges list */}
      <div className="flex flex-wrap gap-2.5 mb-10 pb-4 border-b border-[#ECE7E3]/40">
        <Link
          href="/blog"
          className="text-xs bg-[#FAF8F6] text-[#1A1A1A] px-4 py-2 border border-[#ECE7E3] hover:border-[#D9A8A0] transition-colors sharp-corners"
        >
          همه مقالات
        </Link>
        {categories.map((cat: Category) => (
          <Link
            key={cat.id}
            href={`/blog/category/${cat.slug}`}
            className={`text-xs px-4 py-2 sharp-corners border transition-all ${
              category.id === cat.id
                ? "bg-[#1A1A1A] text-white border-transparent font-semibold"
                : "bg-[#FAF8F6] text-[#1A1A1A] border-[#ECE7E3] hover:border-[#D9A8A0]"
            }`}
          >
            {cat.name}
          </Link>
        ))}
      </div>

      {articles.length === 0 ? (
        <div className="py-24 text-center text-gray-500 bg-[#FAF8F6] border border-[#ECE7E3] sharp-corners">
          <BookOpen size={48} className="mx-auto text-gray-200 mb-3" />
          <p className="text-lg font-medium">هیچ مقاله‌ای در این دسته‌بندی یافت نشد</p>
          <div className="mt-6">
            <Link
              href="/blog"
              className="bg-[#1A1A1A] text-white text-xs px-6 py-3 sharp-corners hover:bg-[#D9A8A0] transition-colors"
            >
              مشاهده کل آرشیو مجله
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {articles.map((art: Article & { category: { name: string } | null }) => (
            <div
              key={art.id}
              className="group flex flex-col space-y-4 border border-[#ECE7E3]/40 p-4 bg-white hover:shadow-md transition-shadow sharp-corners"
            >
              <div className="h-56 bg-gray-100 overflow-hidden sharp-corners relative">
                <Image
                  src={art.featuredImage}
                  alt={art.title}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
              </div>

              <div className="flex flex-col space-y-2.5">
                <span className="text-[10px] text-[#D9A8A0] font-semibold tracking-wider uppercase">
                  {art.category?.name ?? ""}
                </span>
                <h4 className="font-medium text-sm text-[#1A1A1A] leading-snug truncate group-hover:text-[#D9A8A0] transition-colors">
                  <Link href={`/blog/${art.slug}`}>{art.title}</Link>
                </h4>
                <p className="text-xs text-[#6F6F6F] line-clamp-3 leading-relaxed font-light">
                  {art.excerpt}
                </p>
                <div className="flex items-center justify-between text-[10px] text-gray-400 pt-2 border-t border-gray-50">
                  <span className="font-mono">
                    {formatIranDate(art.createdAt)}
                  </span>
                  <Link
                    href={`/blog/${art.slug}`}
                    className="text-xs text-[#1A1A1A] group-hover:text-[#D9A8A0] font-semibold transition-colors flex items-center gap-1"
                  >
                    ادامه مطلب
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
    </>
  );
}
