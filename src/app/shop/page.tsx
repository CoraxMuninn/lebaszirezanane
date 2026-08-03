import { Product, Category } from "@/generated/prisma/client";
import React from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import ShopClient from "./ShopClient";
import type { ProductVariantSize, CategoryCrumb } from "@/lib/types";
import { parseProductVariants } from "@/lib/inventory";
import { resolveProductVariantColor } from "@/lib/productColors";
import { absoluteSiteUrl, SITE_CONFIG } from "@/lib/siteConfig";
import { attachPromotionPricing } from "@/lib/promotions";
import { serializeJsonLd } from "@/lib/articles";
import {
  getCategoryPath,
  getCategoryTitleFragment,
  LEGACY_CATEGORY_SLUGS,
} from "@/lib/categoryPath";
import { getCategorySeoContent } from "@/lib/categorySeoQueries";

interface PageProps {
  searchParams: Promise<{
    search?: string;
    category?: string;
    sort?: string;
    featured?: string;
    minPrice?: string;
    maxPrice?: string;
    page?: string;
    size?: string;
    color?: string;
    dimension?: string;
    inStock?: string;
  }>;
}

export async function generateMetadata({ searchParams }: PageProps): Promise<Metadata> {
  const params = await searchParams;
  const category = params.category ?? "";
  const hasFilters = Object.entries(params).some(([key, value]) =>
    Boolean(value) && key !== "category",
  );
  const canonical = category
    ? absoluteSiteUrl(`/shop/${category}`)
    : absoluteSiteUrl("/shop");

  if (!category) {
    return {
      title: "فروشگاه لباس زیر زنانه | Lebaszirzanane",
      description: "مشاهده و خرید محصولات لباس زیر زنانه با تضمین کیفیت و ارسال محرمانه.",
      alternates: { canonical },
      robots: hasFilters ? { index: false, follow: true } : { index: true, follow: true },
    };
  }

  // Hierarchy-aware metadata: «سوتین فنردار | فروشگاه لباس زیر زنانه»
  const categoryRow = await prisma.category.findUnique({
    where: { slug: category },
    include: { parent: true },
  });
  if (!categoryRow) {
    return {
      title: "فروشگاه لباس زیر زنانه | Lebaszirzanane",
      description: "مشاهده و خرید محصولات لباس زیر زنانه با تضمین کیفیت و ارسال محرمانه.",
      alternates: { canonical },
      robots: { index: false, follow: true },
    };
  }

  const content = await getCategorySeoContent(category);
  const titleFragment = getCategoryTitleFragment(categoryRow);
  const title = content ? content.metaTitle : `${titleFragment} | فروشگاه لباس زیر زنانه`;
  const description = content
    ? content.metaDescription
    : categoryRow.parent
      ? `خرید ${categoryRow.parent.name} ${categoryRow.name} زنانه؛ جدیدترین محصولات ${categoryRow.parent.name} ${categoryRow.name} با تضمین کیفیت و ارسال محرمانه.`
      : `خرید ${categoryRow.name} زنانه؛ جدیدترین محصولات ${categoryRow.name} با تضمین کیفیت و ارسال محرمانه.`;

  return {
    title,
    description,
    alternates: { canonical },
    robots: hasFilters ? { index: false, follow: true } : { index: true, follow: true },
    openGraph: {
      type: "website",
      locale: SITE_CONFIG.locale,
      title,
      description,
      url: canonical,
    },
  };
}

/**
 * Shop page orchestrator (server component). Parses URL params, fetches the
 * filtered product list and categories, then delegates rendering to the client
 * `ShopClient`. All data-fetching logic stays here; presentation lives in the
 * components under `./components`.
 */
export default async function ShopPage({ searchParams }: PageProps) {
  // Await searchParams in Next.js 15+ App Router
  const params = await searchParams;
  const searchQuery = params.search || "";
  const categorySlug = params.category || "";
  const sort = params.sort || "newest";
  const onlyFeatured = params.featured === "true";
  const minPrice = params.minPrice ? parseInt(params.minPrice, 10) : null;
  const maxPrice = params.maxPrice ? parseInt(params.maxPrice, 10) : null;
  const page = params.page ? parseInt(params.page, 10) : 1;
  const limit = 6; // Limit of products per page
  const skip = (page - 1) * limit;

  const selectedSize = params.size || "";
  const selectedColor = params.color || "";
  const selectedDimension = params.dimension || "";
  const onlyInStock = params.inStock === "true";

  // Legacy category slugs (removed by the hierarchy migration) redirect to
  // their canonical replacement so old query-param URLs keep working.
  if (categorySlug && LEGACY_CATEGORY_SLUGS[categorySlug]) {
    redirect(`/shop/${LEGACY_CATEGORY_SLUGS[categorySlug]}`);
  }

  // Fetch all categories for filter sidebar
  const categories = await prisma.category.findMany({
    where: { parentId: null },
    include: { children: true },
    orderBy: { sortOrder: "asc" },
  });

  // Resolve the selected category (with parent) for hierarchy-aware
  // breadcrumbs, filtering and metadata.
  let categoryPath: CategoryCrumb[] = [];
  if (categorySlug) {
    const category = await prisma.category.findUnique({
      where: { slug: categorySlug },
      include: { parent: true, children: true },
    });
    if (category) {
      categoryPath = getCategoryPath(category);
    }
  }

  // Fetch all published products with variants to compute filter options
  // and to apply variant-based filters (size, color, stock) in JS.
  const allPublishedProducts = (await prisma.product.findMany({
    where: { published: true },
    select: { basePrice: true, variants: true },
  })) as Product[];

  // Compute price range from all published products
  const prices = allPublishedProducts.map((p: Product) => p.basePrice);
  const globalMinPrice = prices.length > 0 ? Math.min(...prices) : 0;
  const globalMaxPrice = prices.length > 0 ? Math.max(...prices) : 0;

  // Extract unique sizes/colors and their counts from all published variants
  const sizeSet = new Set<string>();
  const colorMap = new Map<
    string,
    { colorName: string; colorValue: string; colorHoverValue: string }
  >();
  const sizeCounts: Record<string, number> = {};
  const colorCounts: Record<string, number> = {};

  allPublishedProducts.forEach((product: { basePrice: number; variants: string }) => {
    const variants = parseProductVariants(product.variants);
    const productSizes = new Set<string>();
    const productColors = new Set<string>();

    variants.forEach((variant) => {
      const resolvedColor = resolveProductVariantColor(variant);
      if (resolvedColor) {
        colorMap.set(variant.color, {
          colorName: variant.colorName || variant.color,
          colorValue: resolvedColor.color,
          colorHoverValue: resolvedColor.hoverColor,
        });
        productColors.add(variant.color);
      }
      variant.sizes.forEach((size: ProductVariantSize) => {
        sizeSet.add(size.size);
        productSizes.add(size.size);
      });
    });

    productSizes.forEach((size) => {
      sizeCounts[size] = (sizeCounts[size] || 0) + 1;
    });
    productColors.forEach((color) => {
      colorCounts[color] = (colorCounts[color] || 0) + 1;
    });
  });

  const availableSizes = Array.from(sizeSet).sort();
  const availableColors = Array.from(colorMap.entries())
    .map(([color, resolved]) => ({ color, ...resolved }))
    .sort((a, b) => a.colorName.localeCompare(b.colorName, "fa"));
  // Dimension uses the same underlying values as size (no separate dimension field).
  const availableDimensions = [...availableSizes];
  const dimensionCounts = { ...sizeCounts };

  // Build prisma query where clause (variant-independent filters only)
  const whereClause: {
    published: boolean;
    categoryId?: { in: string[] };
    OR?: Array<{ title: { contains: string } } | { description: { contains: string } }>;
    featured?: boolean;
    basePrice?: { gte?: number; lte?: number };
  } = {
    published: true,
  };

  // Filter by category if specified.
  // Parent → all descendants; subcategory → only itself. This keeps the
  // semantics stable regardless of how deep the tree grows.
  if (categorySlug) {
    const category = await prisma.category.findUnique({
      where: { slug: categorySlug },
      include: { children: true },
    });

    if (category) {
      const catIds = [category.id, ...(category.children?.map((c: Category) => c.id) || [])];
      whereClause.categoryId = { in: catIds };
    }
  }

  // Filter by search query if specified
  if (searchQuery) {
    // Basic search on title and description
    whereClause.OR = [
      { title: { contains: searchQuery } },
      { description: { contains: searchQuery } },
    ];
  }

  // Filter by featured
  if (onlyFeatured) {
    whereClause.featured = true;
  }

  // Filter by price range
  if (minPrice !== null || maxPrice !== null) {
    whereClause.basePrice = {};
    if (minPrice !== null) {
      whereClause.basePrice.gte = minPrice;
    }
    if (maxPrice !== null) {
      whereClause.basePrice.lte = maxPrice;
    }
  }

  // Define sort order
  let orderByClause:
    | { createdAt: "desc" }
    | { basePrice: "asc" | "desc" }
    | { featured: "desc" } = { createdAt: "desc" };
  if (sort === "price_asc") {
    orderByClause = { basePrice: "asc" };
  } else if (sort === "price_desc") {
    orderByClause = { basePrice: "desc" };
  } else if (sort === "featured" || sort === "best_selling") {
    orderByClause = { featured: "desc" };
  }
  // "most_viewed" and "newest" fall back to createdAt desc (no view data available)

  // Fetch products matching DB-level filters (category carries its parent so
  // product cards can display «سوتین / فنردار»).
  const dbFilteredProducts: Product[] = await prisma.product.findMany({
    where: whereClause,
    orderBy: orderByClause,
    include: { category: { include: { parent: true } } },
  });

  // Apply variant-based filters in JS (SQLite JSON filtering is limited)
  const filteredProducts: Product[] = dbFilteredProducts.filter((product: Product) => {
    const variants = parseProductVariants(product.variants);

    // Size filter
    if (selectedSize) {
      const hasSize = variants.some((variant) =>
        variant.sizes.some((s: ProductVariantSize) => s.size === selectedSize),
      );
      if (!hasSize) return false;
    }

    // Color filter
    if (selectedColor) {
      const hasColor = variants.some((variant) => variant.color === selectedColor);
      if (!hasColor) return false;
    }

    // Dimension filter (maps to size values since no separate dimension field exists)
    if (selectedDimension) {
      const hasDimension = variants.some((variant) =>
        variant.sizes.some((s: ProductVariantSize) => s.size === selectedDimension),
      );
      if (!hasDimension) return false;
    }

    // Stock filter uses the server-maintained Product.stock aggregate.
    if (onlyInStock && product.stock <= 0) return false;

    return true;
  });

  const totalProducts = filteredProducts.length;
  const totalPages = Math.ceil(totalProducts / limit);
  const paginatedProducts = filteredProducts.slice(skip, skip + limit);
  const promotedProducts = await attachPromotionPricing(paginatedProducts);

  // BreadcrumbList structured data — full parent → child context.
  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "خانه", item: SITE_CONFIG.url },
      { "@type": "ListItem", position: 2, name: "فروشگاه", item: absoluteSiteUrl("/shop") },
      ...categoryPath.map((crumb, index) => ({
        "@type": "ListItem",
        position: index + 3,
        name: crumb.name,
        item: absoluteSiteUrl(`/shop/${crumb.slug}`),
      })),
    ],
  };

  const pageUrl = categorySlug
    ? absoluteSiteUrl(`/shop/${categorySlug}`)
    : absoluteSiteUrl("/shop");

  const itemListSchema = {
    "@type": "ItemList",
    itemListElement: promotedProducts.map((product, index) => ({
      "@type": "ListItem",
      position: index + 1,
      url: absoluteSiteUrl(`/product/${product.slug}`),
      name: product.title,
    })),
  };

  const collectionSchema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name:
      categoryPath.length > 0
        ? `${categoryPath[categoryPath.length - 1].name} - فروشگاه لباس زیر زنانه`
        : "فروشگاه لباس زیر زنانه - Lebaszirzanane",
    description:
      categoryPath.length > 0
        ? `خرید انواع ${categoryPath[categoryPath.length - 1].name} با تضمین کیفیت و ارسال محرمانه.`
        : "مشاهده و خرید محصولات لباس زیر زنانه با تضمین کیفیت و ارسال محرمانه.",
    url: pageUrl,
    mainEntity: itemListSchema,
  };

  const activeCategoryContent = categorySlug ? await getCategorySeoContent(categorySlug) : null;
  const faqSchema =
    activeCategoryContent && activeCategoryContent.faqItems.length > 0
      ? {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: activeCategoryContent.faqItems.map((f) => ({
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
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(collectionSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbSchema) }}
      />
      {faqSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: serializeJsonLd(faqSchema) }}
        />
      )}
      <ShopClient
        categories={JSON.parse(JSON.stringify(categories))}
        categoryPath={categoryPath}
        activeCategoryContent={activeCategoryContent}
        products={JSON.parse(JSON.stringify(promotedProducts))}
        totalProducts={totalProducts}
        totalPages={totalPages}
        priceRange={{ min: globalMinPrice, max: globalMaxPrice }}
        availableSizes={availableSizes}
        availableColors={availableColors}
        availableDimensions={availableDimensions}
        filterCounts={{ sizeCounts, colorCounts, dimensionCounts }}
        searchQuery={searchQuery}
        categorySlug={categorySlug}
        sort={sort}
        onlyFeatured={onlyFeatured}
        minPrice={minPrice}
        maxPrice={maxPrice}
        page={page}
        limit={limit}
        size={selectedSize}
        color={selectedColor}
        dimension={selectedDimension}
        inStock={onlyInStock}
      />
    </>
  );
}
export const revalidate = 60;
