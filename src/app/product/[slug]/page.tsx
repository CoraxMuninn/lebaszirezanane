import React from "react";
import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { getProductReviewData } from "@/lib/reviews/queries";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import ProductClient from "./ProductClient";
import { getProductMainImage, isProductAvailable, parseProductVariants } from "@/lib/inventory";
import { getCleanMetaDescription } from "@/lib/htmlToText";
import { absoluteSiteUrl, SITE_CONFIG } from "@/lib/siteConfig";
import { serializeJsonLd } from "@/lib/articles";
import { attachPromotionPricing } from "@/lib/promotions";

interface ProductPageProps {
  params: Promise<{
    slug: string;
  }>;
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await prisma.product.findFirst({
    where: { published: true, OR: [{ slug }, { id: slug }] },
    select: {
      slug: true,
      title: true,
      description: true,
      variants: true,
      metaTitle: true,
      metaDescription: true,
      canonicalUrl: true,
      indexStatus: true,
    },
  });
  if (!product) return { robots: { index: false, follow: false } };
  const title = product.metaTitle || product.title;
  const description = product.metaDescription || getCleanMetaDescription(product.description, 155);
  const image = absoluteSiteUrl(getProductMainImage(product.variants));
  return {
    title: `${title} | ${SITE_CONFIG.name}`,
    description,
    alternates: { canonical: product.canonicalUrl || absoluteSiteUrl(`/product/${product.slug}`) },
    robots: { index: product.indexStatus, follow: true },
    openGraph: {
      type: "website",
      locale: SITE_CONFIG.locale,
      title,
      description,
      url: absoluteSiteUrl(`/product/${product.slug}`),
      images: [{ url: image, alt: product.title }],
    },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}

export default async function ProductDetailPage({ params }: ProductPageProps) {
  const resolvedParams = await params;
  const slug = resolvedParams.slug;

  // Fetch product from DB (category carries its parent for the full
  // hierarchy: «فروشگاه ← سوتین ← فنردار ← product»).
  const product = await prisma.product.findFirst({
    where: { published: true, OR: [{ slug }, { id: slug }] },
    include: { category: { include: { parent: true } } },
  });

  if (!product) {
    notFound();
  }
  if (slug !== product.slug) redirect(`/product/${product.slug}`);

  const [session, reviewData] = await Promise.all([
    auth(),
    getProductReviewData(product.id),
  ]);

  // Fetch related products
  const relatedProducts = await prisma.product.findMany({
    where: {
      categoryId: product.categoryId,
      NOT: { id: product.id },
      published: true,
    },
    take: 4,
    include: { category: { include: { parent: true } } },
  });
  const [promotedProduct, ...promotedRelatedProducts] = await attachPromotionPricing([
    product,
    ...relatedProducts,
  ]);
  const productUrl = absoluteSiteUrl(`/product/${product.slug}`);
  // Google's Product schema convention: "Category > Subcategory".
  const productCategoryLabel = product.category.parent
    ? `${product.category.parent.name} > ${product.category.name}`
    : product.category.name;

  const allProductImages = Array.from(
    new Set(
      parseProductVariants(product.variants)
        .flatMap((v) => v.images)
        .filter(Boolean)
        .map((img) => absoluteSiteUrl(img)),
    ),
  );
  const validProductImages =
    allProductImages.length > 0
      ? allProductImages
      : [absoluteSiteUrl(getProductMainImage(product.variants))];

  const productSchema = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.title,
    description: product.metaDescription || getCleanMetaDescription(product.description, 155),
    image: validProductImages,
    sku: product.id,
    category: productCategoryLabel,
    brand: { "@type": "Brand", name: SITE_CONFIG.name },
    offers: {
      "@type": "Offer",
      url: productUrl,
      priceCurrency: SITE_CONFIG.currency,
      price: (promotedProduct.promotionPricing?.finalPrice ?? product.basePrice) * 10,
      availability: isProductAvailable(product) ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      itemCondition: "https://schema.org/NewCondition",
    },
    ...(reviewData.summary.totalReviews > 0
      ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: reviewData.summary.averageRating,
            reviewCount: reviewData.summary.totalReviews,
          },
        }
      : {}),
    ...(reviewData.reviews.length > 0
      ? {
          review: reviewData.reviews.map((r) => ({
            "@type": "Review",
            author: {
              "@type": "Person",
              name: r.userName || "خریدار لباس زیر زنانه",
            },
            datePublished: r.createdAt,
            reviewRating: {
              "@type": "Rating",
              ratingValue: r.rating,
              bestRating: 5,
              worstRating: 1,
            },
            reviewBody: r.comment,
          })),
        }
      : {}),
  };
  // BreadcrumbList with the full category path:
  // خانه ← فروشگاه ← سوتین ← فنردار ← product title
  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "خانه", item: SITE_CONFIG.url },
      { "@type": "ListItem", position: 2, name: "فروشگاه", item: absoluteSiteUrl("/shop") },
      ...(product.category.parent
        ? [{
            "@type": "ListItem",
            position: 3,
            name: product.category.parent.name,
            item: absoluteSiteUrl(`/shop/${product.category.parent.slug}`),
          }]
        : []),
      {
        "@type": "ListItem",
        position: product.category.parent ? 4 : 3,
        name: product.category.name,
        item: absoluteSiteUrl(`/shop/${product.category.slug}`),
      },
      {
        "@type": "ListItem",
        position: product.category.parent ? 5 : 4,
        name: product.title,
        item: productUrl,
      },
    ],
  };

  let faqList: Array<{ question: string; answer: string }> = [];
  try {
    const parsed = JSON.parse(product.faq || "[]");
    if (Array.isArray(parsed)) {
      faqList = parsed.filter(
        (item: unknown): item is { question: string; answer: string } =>
          Boolean(
            item &&
              typeof item === "object" &&
              "question" in item &&
              typeof (item as { question: unknown }).question === "string" &&
              "answer" in item &&
              typeof (item as { answer: unknown }).answer === "string",
          ),
      );
    }
  } catch {
    faqList = [];
  }

  const faqSchema =
    faqList.length > 0
      ? {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faqList.map((f) => ({
            "@type": "Question",
            name: f.question,
            acceptedAnswer: {
              "@type": "Answer",
              text: f.answer,
            },
          })),
        }
      : null;

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(productSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbSchema) }} />
      {faqSchema && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(faqSchema) }} />
      )}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 md:py-8 lg:py-10" dir="rtl">
      {/* Breadcrumb — full hierarchy: خانه ← فروشگاه ← سوتین ← فنردار ← title */}
      <nav aria-label="breadcrumb" className="flex items-center gap-1.5 text-xs text-[#6F6F6F] mb-4 md:mb-6 lg:mb-8 font-light text-right">
        <Link href="/" className="hover:text-[#D9A8A0] transition-colors">خانه</Link>
        <ChevronRight size={12} className="rotate-180 text-gray-300" />
        <Link href="/shop" className="hover:text-[#D9A8A0] transition-colors">فروشگاه</Link>
        {product.category.parent && (
          <>
            <ChevronRight size={12} className="rotate-180 text-gray-300" />
            <Link
              href={`/shop/${product.category.parent.slug}`}
              className="hover:text-[#D9A8A0] transition-colors"
            >
              {product.category.parent.name}
            </Link>
          </>
        )}
        <ChevronRight size={12} className="rotate-180 text-gray-300" />
        <Link
          href={`/shop/${product.category.slug}`}
          className="hover:text-[#D9A8A0] transition-colors"
        >
          {product.category.name}
        </Link>
        <ChevronRight size={12} className="rotate-180 text-gray-300" />
        <span className="text-[#D9A8A0] truncate max-w-xs">{product.title}</span>
      </nav>

      {/* Product Interactive Main Section */}
      <ProductClient
        product={JSON.parse(JSON.stringify(promotedProduct))}
        reviews={reviewData.reviews}
        reviewSummary={reviewData.summary}
        relatedProducts={JSON.parse(JSON.stringify(promotedRelatedProducts))}
        currentUserId={session?.user?.id ?? null}
        isAuthenticated={Boolean(session?.user?.id)}
      />
      </div>
    </>
  );
}
