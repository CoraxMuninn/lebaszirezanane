import { Product, Article } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { getProductMainImage, isProductAvailable } from "@/lib/inventory";
import {
  getPersianSearchVariants,
  normalizePersianText,
  rankPersianSearchMatch,
} from "@/lib/persianText";
import { attachPromotionPricing } from "@/lib/promotions";
import type { SearchResultArticle, SearchResultProduct } from "@/lib/types";

/** Guardrail on how many DB candidates are ranked per content type. */

interface SearchProductWithCategory extends Product {
  category?: { name?: string; parent?: { name?: string } | null } | null;
}
interface PromotionPricingData {
  discount?: number;
  originalPrice?: number;
  finalPrice?: number;
  percentageSaved?: number;
  badgeText?: string;
  badgeColor?: string;
}
interface SearchProductWithPromotion extends SearchProductWithCategory {
  promotionPricing?: PromotionPricingData | null;
}
/* eslint-disable @typescript-eslint/no-unused-vars */
interface RankedProductItem {
  rank: number;
  product: SearchProductWithPromotion;
}
/* eslint-disable @typescript-eslint/no-unused-vars */
interface RankedArticleItem {
  rank: number;
  article: Article & { category: { name: string } | null };
}

const CANDIDATE_LIMIT = 30;

export interface StoreSearchOptions {
  /** Max ranked products returned (defaults to the quick-search preview size). */
  productLimit?: number;
  /** Max ranked articles returned (defaults to the quick-search preview size). */
  articleLimit?: number;
}

export interface StoreSearchResult {
  products: SearchResultProduct[];
  articles: SearchResultArticle[];
  query: string;
}

/**
 * Shared store search used by both the quick-search API (`/api/search`) and the
 * full results page (`/search`). One implementation keeps ranking, Persian
 * normalization and promotion pricing identical across every search surface.
 */
export async function searchStore(
  rawQuery: string,
  { productLimit = 5, articleLimit = 5 }: StoreSearchOptions = {},
): Promise<StoreSearchResult> {
  const normalizedQuery = normalizePersianText(rawQuery.trim());
  const variants = getPersianSearchVariants(rawQuery.trim());

  const [productCandidates, articleCandidates] = await Promise.all([
    prisma.product.findMany({
      where: {
        published: true,
        OR: variants.flatMap((term) => [
          { title: { contains: term } },
          { description: { contains: term } },
          { slug: { contains: term } },
          // Match both the subcategory name («فنردار») and its parent name
          // («سوتین»), preserving the hierarchy context in search.
          { category: { name: { contains: term } } },
          { category: { parent: { name: { contains: term } } } },
        ]),
      },
      select: {
        id: true,
        title: true,
        slug: true,
        description: true,
        categoryId: true,
        basePrice: true,
        stock: true,
        variants: true,
        updatedAt: true,
        category: { select: { name: true, parent: { select: { name: true } } } },
      },
      orderBy: { updatedAt: "desc" },
      take: CANDIDATE_LIMIT,
    }),
    prisma.article.findMany({
      where: {
        publishStatus: "Published",
        OR: variants.flatMap((term) => [
          { title: { contains: term } },
          { excerpt: { contains: term } },
          { content: { contains: term } },
          { slug: { contains: term } },
          { category: { name: { contains: term } } },
        ]),
      },
      select: {
        id: true,
        title: true,
        slug: true,
        excerpt: true,
        featuredImage: true,
        updatedAt: true,
        category: { select: { name: true } },
      },
      orderBy: { updatedAt: "desc" },
      take: CANDIDATE_LIMIT,
    }),
  ]);

  const rankedProducts = productCandidates
    .map((product) => ({
      product,
      rank: rankPersianSearchMatch(normalizedQuery, {
        title: product.title,
        // «سوتین فنردار» — parent context participates in ranking, so
        // searching «سوتین» surfaces products from all its subcategories.
        category: product.category.parent
          ? `${product.category.parent.name} ${product.category.name}`
          : product.category.name,
        summary: product.description,
      }),
    }))
    .sort((left, right) =>
      right.rank - left.rank
      || right.product.updatedAt.getTime() - left.product.updatedAt.getTime(),
    )
    .slice(0, productLimit)
    .map(({ product }) => product);
  const promotionAwareProducts = await attachPromotionPricing(rankedProducts);

  const products: SearchResultProduct[] = promotionAwareProducts.map((product) => ({
    id: product.id,
    title: product.title,
    slug: product.slug,
    originalPrice: product.promotionPricing?.originalPrice ?? product.basePrice,
    finalPrice: product.promotionPricing?.finalPrice ?? product.basePrice,
    discountPercentage: product.promotionPricing?.percentageSaved ?? 0,
    promotionBadge: product.promotionPricing?.badgeText ?? null,
    promotionBadgeColor: product.promotionPricing?.badgeColor ?? null,
    // Full hierarchy label: «سوتین / فنردار» — never a bare subcategory name.
    categoryName: product.category.parent
      ? `${product.category.parent.name} / ${product.category.name}`
      : product.category.name,
    image: getProductMainImage(product.variants),
    isAvailable: isProductAvailable(product),
  }));

  const articles: SearchResultArticle[] = articleCandidates
    .map((article) => ({
      article,
      rank: rankPersianSearchMatch(normalizedQuery, {
        title: article.title,
        category: article.category.name,
        summary: article.excerpt,
      }),
    }))
    .sort((left, right) =>
      right.rank - left.rank
      || right.article.updatedAt.getTime() - left.article.updatedAt.getTime(),
    )
    .slice(0, articleLimit)
    .map(({ article }) => ({
      id: article.id,
      title: article.title,
      slug: article.slug,
      excerpt: article.excerpt,
      categoryName: article.category.name,
      image: article.featuredImage,
    }));

  return { products, articles, query: normalizedQuery };
}
