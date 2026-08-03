import type { StorefrontProduct } from "@/lib/types";
import { Product } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import HeroSection from "./components/home/HeroSection";
import CategorySection from "./components/home/CategorySection";
import ProductShowcase from "./components/home/ProductShowcase";
import DiscreetShippingBanner from "./components/home/DiscreetShippingBanner";
import TrustBadges from "./components/home/TrustBadges";
import FeaturesSection from "./components/home/FeaturesSection";
import BlogSection from "./components/home/BlogSection";
import { attachPromotionPricing } from "@/lib/promotions";
import { serializeJsonLd } from "@/lib/articles";
import { SITE_CONFIG, absoluteSiteUrl } from "@/lib/siteConfig";

/**
 * Home page orchestrator (server component). Fetches live homepage data from
 * the database and composes the extracted presentational sections; all
 * business/data-fetching logic stays here, mirroring the Cart/Checkout module
 * pattern (thin orchestrator + dedicated section components).
 */
export default async function HomePage() {
  // Fetch live homepage data from database
  const newestProducts = await prisma.product.findMany({
    where: { published: true },
    include: { category: { include: { parent: true } } },
    orderBy: { createdAt: "desc" },
    take: 8, // Fetch enough to support smooth sliding!
  });

  const bestSellingProducts = await prisma.product.findMany({
    where: { published: true, featured: true },
    include: { category: { include: { parent: true } } },
    orderBy: { createdAt: "desc" },
    take: 8, // Fetch enough for a slider!
  });

  const featuredArticles = await prisma.article.findMany({
    take: 3,
    where: { publishStatus: "Published" },
    include: { category: { include: { parent: true } } },
    orderBy: { createdAt: "desc" },
  });
  const uniqueProducts = [
    ...new Map(
      [...newestProducts, ...bestSellingProducts].map((product) => [
        product.id,
        product,
      ]),
    ).values(),
  ];
  const promotedProducts = await attachPromotionPricing(uniqueProducts);
  const pricingMap = new Map(
    promotedProducts.map((product: Product) => [product.id, product]),
  );
  const promotedNewest: StorefrontProduct[] = newestProducts.map(
    (product: Product) => pricingMap.get(product.id)!,
  ) as StorefrontProduct[];
  const promotedBestSelling: StorefrontProduct[] = bestSellingProducts.map(
    (product: Product) => pricingMap.get(product.id)!,
  ) as StorefrontProduct[];

  const websiteSchema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE_CONFIG.url}/#website`,
    "url": SITE_CONFIG.url,
    "name": "لباس زیر زنانه - Lebaszirzanane",
    "inLanguage": "fa-IR",
    "potentialAction": {
      "@type": "SearchAction",
      "target": `${SITE_CONFIG.url}/search?q={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  };

  const organizationSchema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${SITE_CONFIG.url}/#organization`,
    name: "لباس زیر زنانه - Lebaszirzanane",
    url: SITE_CONFIG.url,
    logo: {
      "@type": "ImageObject",
      url: absoluteSiteUrl(SITE_CONFIG.defaultImage),
    },
    "address": {
      "@type": "PostalAddress",
      "streetAddress": "خیابان ولیعصر، بالاتر از میدان ونک، برج نگار، طبقه ۱۰",
      "addressLocality": "تهران",
      "addressRegion": "تهران",
      "postalCode": "1435678901",
      "addressCountry": "IR",
    },
    "contactPoint": {
      "@type": "ContactPoint",
      "telephone": "+98-9121111111",
      "contactType": "customer service",
      "areaServed": "IR",
      "availableLanguage": "Persian",
    },
    sameAs: [
      "https://instagram.com/lebaszirzanane",
      "https://t.me/lebaszirzanane",
      "https://youtube.com/@lebaszirzanane",
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(websiteSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(organizationSchema) }}
      />
      <div className="flex flex-col space-y-18 md:space-y-24 pb-18 md:pb-20 overflow-x-hidden bg-white">
        <HeroSection />
        <CategorySection />
        <ProductShowcase title="جدیدترین محصولات" products={promotedNewest} />
        <DiscreetShippingBanner />
        <ProductShowcase
          title="محبوب‌ترین محصولات"
          products={promotedBestSelling}
          isBestSeller
        />
        <TrustBadges />
        <FeaturesSection />
        <BlogSection articles={featuredArticles} />
      </div>
    </>
  );
}
