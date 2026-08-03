import "server-only";

import { prisma } from "@/lib/prisma";
import type { Article, Category } from "@/generated/prisma/client";
import { absoluteSiteUrl } from "@/lib/siteConfig";
import {
  REGISTERED_CORNERSTONE_ARTICLES,
  type RegisteredArticleDefinition,
} from "./articleRegistry";

/**
 * Hydrate a registered article definition with its actual Category object
 * fetched from the database.
 */
export async function getRegisteredArticleWithCategory(
  def: RegisteredArticleDefinition,
): Promise<(Article & { category: Category | null }) | null> {
  const cat = await prisma.category.findUnique({
    where: { slug: def.categorySlug },
  });

  const articleObj: Article & { category: Category | null } = {
    id: def.id,
    title: def.title,
    slug: def.slug,
    excerpt: def.excerpt,
    content: def.content,
    featuredImage: def.featuredImage,
    categoryId: cat?.id ?? def.categorySlug,
    metaTitle: def.metaTitle,
    metaDescription: def.metaDescription,
    canonicalUrl:
      def.canonicalUrl ?? absoluteSiteUrl(`/blog/${def.slug}`),
    indexStatus: def.indexStatus,
    publishStatus: def.publishStatus,
    scheduledAt: null,
    createdAt: new Date(def.createdAt),
    updatedAt: new Date(def.updatedAt),
    category: cat,
  };

  return articleObj;
}

/**
 * Fetch all published articles from both the Prisma database and the application-level
 * cornerstone registry, sorted chronologically by createdAt descending.
 */
export async function getAllPublishedArticles(): Promise<
  Array<Article & { category: Category | null }>
> {
  const dbArticles = await prisma.article.findMany({
    where: { publishStatus: "Published" },
    include: { category: true },
    orderBy: { createdAt: "desc" },
  });

  const registeredPromises = REGISTERED_CORNERSTONE_ARTICLES.map((def) =>
    getRegisteredArticleWithCategory(def),
  );
  const registeredResolved = (await Promise.all(registeredPromises)).filter(
    (item): item is Article & { category: Category | null } => item !== null,
  );

  const dbSlugs = new Set(dbArticles.map((a) => a.slug));
  const uniqueRegistered = registeredResolved.filter(
    (r) => !dbSlugs.has(r.slug),
  );

  const combined = [...dbArticles, ...uniqueRegistered];
  combined.sort(
    (a, b) => b.createdAt.getTime() - a.createdAt.getTime(),
  );

  return combined;
}

/**
 * Find a single published article by slug from DB or Registry.
 */
export async function getArticleBySlug(
  slug: string,
): Promise<(Article & { category: Category | null }) | null> {
  const dbArticle = await prisma.article.findFirst({
    where: { slug, publishStatus: "Published" },
    include: { category: true },
  });
  if (dbArticle) {
    return dbArticle;
  }

  const def = REGISTERED_CORNERSTONE_ARTICLES.find((a) => a.slug === slug);
  if (!def) {
    return null;
  }

  return getRegisteredArticleWithCategory(def);
}

/**
 * Find published articles belonging to a category slug from DB and Registry.
 */
export async function getArticlesByCategorySlug(
  categorySlug: string,
): Promise<Array<Article & { category: Category | null }>> {
  const category = await prisma.category.findUnique({
    where: { slug: categorySlug },
  });

  let dbArticles: Array<Article & { category: Category | null }> = [];
  if (category) {
    dbArticles = await prisma.article.findMany({
      where: {
        categoryId: category.id,
        publishStatus: "Published",
      },
      include: { category: true },
      orderBy: { createdAt: "desc" },
    });
  }

  const registeredPromises = REGISTERED_CORNERSTONE_ARTICLES.filter(
    (a) => a.categorySlug === categorySlug,
  ).map((def) => getRegisteredArticleWithCategory(def));

  const registeredResolved = (await Promise.all(registeredPromises)).filter(
    (item): item is Article & { category: Category | null } => item !== null,
  );

  const dbSlugs = new Set(dbArticles.map((a) => a.slug));
  const uniqueRegistered = registeredResolved.filter(
    (r) => !dbSlugs.has(r.slug),
  );

  const combined = [...dbArticles, ...uniqueRegistered];
  combined.sort(
    (a, b) => b.createdAt.getTime() - a.createdAt.getTime(),
  );

  return combined;
}

/**
 * Get up to `limit` related published articles for a given category slug.
 */
export async function getRelatedArticlesForCategory(
  categorySlug: string,
  limit: number = 3,
): Promise<Array<Article & { category: Category | null }>> {
  const all = await getArticlesByCategorySlug(categorySlug);
  return all.slice(0, limit);
}
