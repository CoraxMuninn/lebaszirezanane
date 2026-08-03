/* eslint-disable @typescript-eslint/no-unused-vars */
import { Article, Category } from "@/generated/prisma/client";
import React from "react";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatIranDate } from "@/lib/formatDate";
import { notFound } from "next/navigation";
import { ChevronRight, Calendar, User, BookOpen, Clock, Tag } from "lucide-react";
import Image from "next/image";
import {
  absoluteMediaUrl,
  prepareArticleContent,
  serializeJsonLd,
} from "@/lib/articles";
import { absoluteSiteUrl, SITE_CONFIG } from "@/lib/siteConfig";
import { getArticleBySlug } from "@/lib/articleQueries";

interface ArticleSlugProps {
  params: Promise<{
    slug: string;
  }>;
}

export async function generateMetadata({ params }: ArticleSlugProps) {
  const resolvedParams = await params;
  const article = await getArticleBySlug(resolvedParams.slug);

  if (!article) return {};

  const title = article.metaTitle || article.title;
  const description = article.metaDescription || article.excerpt;
  const url = article.canonicalUrl || absoluteSiteUrl(`/blog/${article.slug}`);
  const image = absoluteSiteUrl(article.featuredImage);
  return {
    title: `${title} | مجله لباس زیر زنانه`,
    description,
    alternates: { canonical: url },
    robots: { index: article.indexStatus, follow: true },
    openGraph: {
      type: "article",
      locale: SITE_CONFIG.locale,
      title,
      description,
      url,
      images: [{ url: image, alt: article.title }],
      publishedTime: article.createdAt.toISOString(),
      modifiedTime: article.updatedAt.toISOString(),
    },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}

export default async function ArticleDetailPage({ params }: ArticleSlugProps) {
  const resolvedParams = await params;
  const slug = resolvedParams.slug;

  const article = await getArticleBySlug(slug);

  if (!article) {
    notFound();
  }

  // Sanitize legacy content as a defense-in-depth measure and ensure every
  // editor heading has a real, unique anchor for the table of contents.
  const preparedContent = prepareArticleContent(article.content);
  const headings = preparedContent.headings;
  const bodyProvidesH1 = headings.some((heading) => heading.level === 1);

  // Fetch some related articles
  const relatedArticles = await prisma.article.findMany({
    where: {
      categoryId: article.categoryId,
      NOT: { id: article.id },
      publishStatus: "Published",
    },
    take: 2,
  });

  // Structured Data (JSON-LD) for SEO
  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "headline": article.title,
    "description": article.excerpt,
    "image": absoluteMediaUrl(article.featuredImage),
    "datePublished": article.createdAt.toISOString(),
    "dateModified": article.updatedAt.toISOString(),
    "author": {
      "@type": "Organization",
      "name": "تحریریه لباس زیر زنانه - Lebaszirzanane Editorial",
      "url": SITE_CONFIG.url,
    },
    "publisher": {
      "@type": "Organization",
      "name": "Lebaszirzanane",
      "logo": {
        "@type": "ImageObject",
        "url": absoluteSiteUrl(SITE_CONFIG.defaultImage),
      },
    },
    "mainEntityOfPage": {
      "@type": "WebPage",
      "@id": absoluteSiteUrl(`/blog/${article.slug}`),
    },
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "خانه",
        item: SITE_CONFIG.url,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "مجله مد و زیبایی",
        item: absoluteSiteUrl("/blog"),
      },
      ...(article.category
        ? [
            {
              "@type": "ListItem",
              position: 3,
              name: article.category.name,
              item: absoluteSiteUrl(`/blog/category/${article.category.slug}`),
            },
          ]
        : []),
      {
        "@type": "ListItem",
        position: article.category ? 4 : 3,
        name: article.title,
        item: absoluteSiteUrl(`/blog/${article.slug}`),
      },
    ],
  };

  return (
    <>
      {/* Inject Structured Data for SEO */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(articleSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbSchema) }}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 text-right font-light" dir="rtl">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-1.5 text-xs text-[#6F6F6F] mb-8 font-light">
          <Link href="/" className="hover:text-[#D9A8A0] transition-colors">خانه</Link>
          <ChevronRight size={12} className="rotate-180 text-gray-300" />
          <Link href="/blog" className="hover:text-[#D9A8A0] transition-colors">مجله مد</Link>
          <ChevronRight size={12} className="rotate-180 text-gray-300" />
          {article.category && (
            <>
              <Link href={`/blog/category/${article.category.slug}`} className="hover:text-[#D9A8A0] transition-colors">
                {article.category.name}
              </Link>
              <ChevronRight size={12} className="rotate-180 text-gray-300" />
            </>
          )}
          <span className="text-[#D9A8A0] truncate max-w-xs">{article.title}</span>
        </nav>

        {/* Content Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          
          {/* RIGHT SIDE: Main Content Panel (Span 8) */}
          <article className="lg:col-span-8 bg-white border border-[#ECE7E3] p-6 sm:p-8 sharp-corners shadow-sm space-y-6">
            {article.category && (
              <span className="inline-flex items-center gap-1 text-[10px] text-[#D9A8A0] font-semibold tracking-wider bg-[#FAF8F6] border border-[#ECE7E3] py-1 px-2.5 sharp-corners uppercase">
                <Tag size={10} />
                {article.category.name}
              </span>
            )}

            {bodyProvidesH1 ? (
              <p className="text-2xl sm:text-3xl font-light text-[#1A1A1A] font-serif leading-snug">
                {article.title}
              </p>
            ) : (
              <h1 className="text-2xl sm:text-3xl font-light text-[#1A1A1A] font-serif leading-snug">
                {article.title}
              </h1>
            )}

            {/* Author meta and stats */}
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[#6F6F6F] border-y border-[#ECE7E3]/60 py-3.5 font-light">
              <span className="flex items-center gap-1">
                <Calendar size={13} />
                تاریخ انتشار: {formatIranDate(article.createdAt)}
              </span>
              <span className="flex items-center gap-1">
                <User size={13} />
                نویسنده: کادر دپارتمان بهداشت و مد
              </span>
              <span className="flex items-center gap-1">
                <Clock size={13} />
                زمان مطالعه: ۶ دقیقه
              </span>
            </div>

            {/* Featured Image */}
            <div className="h-56 sm:h-96 md:h-[450px] bg-gray-100 overflow-hidden sharp-corners relative">
              <Image
                src={article.featuredImage}
                alt={article.title}
                fill
                sizes="(max-width: 1024px) 100vw, 66vw"
                className="w-full h-full object-cover"
              />
            </div>

            {/* Render article body */}
            <div
              className="article-rich-text max-w-none text-justify text-xs leading-relaxed text-[#1A1A1A] sm:text-sm"
              dangerouslySetInnerHTML={{ __html: preparedContent.html }}
            />

            {/* Contextual Commercial Callout Banner connecting Blog Reader to Relevant Category */}
            {article.category && (
              <div className="mt-10 border border-[#ECE7E3] bg-[#FAF8F6] p-6 sharp-corners flex flex-col sm:flex-row items-center justify-between gap-4 shadow-sm">
                <div>
                  <span className="text-xs font-semibold text-[#D9A8A0] block mb-1">
                    کلکسیون تخصصی فروشگاه
                  </span>
                  <h4 className="text-sm sm:text-base font-serif text-[#1A1A1A]">
                    مشاهده و خرید جدیدترین مدل‌های {article.category.name}
                  </h4>
                  <p className="text-xs text-[#6F6F6F] mt-1 font-light">
                    با تضمین اصالت، سایزبندی دقیق و ارسال کاملاً محرمانه از تهران
                  </p>
                </div>
                <Link
                  href={`/shop/${article.category.slug}`}
                  className="text-xs bg-[#1A1A1A] text-white px-6 py-3.5 sharp-corners hover:bg-[#D9A8A0] transition-colors shrink-0 font-semibold"
                >
                  مشاهده محصولات {article.category.name}
                </Link>
              </div>
            )}
          </article>

          {/* LEFT SIDE: Dynamic TOC Sidebar & Related (Span 4) */}
          <aside className="lg:col-span-4 space-y-8 lg:sticky lg:top-36 h-fit">
            
            {/* Table of Contents Box */}
            {headings.length > 0 && (
              <div className="border border-[#ECE7E3] bg-[#FAF8F6] p-6 sharp-corners">
                <h3 className="font-bold text-xs sm:text-sm text-[#1A1A1A] border-b border-[#ECE7E3] pb-2.5 mb-4 flex items-center gap-2">
                  <BookOpen size={16} className="text-[#D9A8A0]" />
                  فهرست مطالب مقاله
                </h3>
                <nav className="flex flex-col gap-2.5 text-xs text-[#6F6F6F]">
                  {headings.map((h) => (
                    <a
                      key={h.id}
                      href={`#${h.id}`}
                      className={`block border-r border-[#ECE7E3] pr-2 leading-relaxed transition-colors hover:text-[#D9A8A0] ${
                        h.level > 2 ? "text-gray-400 font-normal" : "font-medium"
                      }`}
                      style={{ marginInlineStart: `${Math.max(0, h.level - 2) * 0.75}rem` }}
                    >
                      {h.text}
                    </a>
                  ))}
                </nav>
              </div>
            )}

            {/* Quick 7-Day return promo banner inside sidebar */}
            <div className="border border-[#ECE7E3] p-6 sharp-corners bg-[#1A1A1A] text-white text-right space-y-4">
              <span className="text-[10px] text-[#D9A8A0] font-bold tracking-widest block">DISCREET PACKAGING</span>
              <h4 className="font-bold text-sm leading-snug">رعایت حریم شخصی و ارسال دیسکریت</h4>
              <p className="text-[10px] text-gray-300 leading-normal">
                تمامی سفارشات شما بدون نام محصول و در پاکت‌های فاقد برند ارسال می‌شوند تا با خیال آسوده بتوانید خرید خود را انجام دهید.
              </p>
              <Link
                href="/privacy"
                className="inline-block text-[11px] text-[#D9A8A0] font-bold hover:underline"
              >
                مطالعه تعهدات حریم خصوصی
              </Link>
            </div>

            {/* Related Articles inside sidebar */}
            {relatedArticles.length > 0 && (
              <div className="border border-[#ECE7E3] p-6 sharp-corners bg-white space-y-4">
                <h3 className="font-bold text-xs sm:text-sm text-[#1A1A1A] border-b border-[#ECE7E3] pb-2.5">
                  مقالات مرتبط دیگر
                </h3>
                <div className="space-y-4">
                  {relatedArticles.map((art: Article) => (
                    <Link
                      key={art.id}
                      href={`/blog/${art.slug}`}
                      className="group flex gap-3 text-xs items-center cursor-pointer"
                    >
                      <Image src={art.featuredImage} alt={art.title} width={48} height={48} className="w-12 h-12 object-cover sharp-corners bg-gray-50" />
                      <div className="flex-1 min-w-0">
                        <h4 className="font-medium text-[#1A1A1A] truncate group-hover:text-[#D9A8A0] transition-colors">
                          {art.title}
                        </h4>
                        <p className="text-[10px] text-gray-400 mt-1 font-mono">
                          {formatIranDate(art.createdAt)}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </aside>

        </div>
      </div>
    </>
  );
}
