/* eslint-disable @typescript-eslint/no-unused-vars */
import { Product, Category, Article } from "@/generated/prisma/client";

interface SitemapProduct { slug: string; updatedAt: Date }
interface SitemapCategory { slug: string; updatedAt: Date; _count: { articles: number } }
interface SitemapArticle { slug: string; updatedAt: Date }

import { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";
import { SITE_CONFIG } from "@/lib/siteConfig";
import { getAllPublishedArticles } from "@/lib/articleQueries";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = SITE_CONFIG.url;

  // Static URLs
  const staticUrls = [
    "",
    "/about",
    "/contact",
    "/privacy",
    "/shop",
    "/blog",
    "/size-guide",
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: "daily" as const,
    priority: route === "" ? (1.0 as const) : (0.8 as const),
  }));

  try {
    // Dynamic Product URLs
    const products = await prisma.product.findMany({
      where: { published: true, indexStatus: true },
      select: { slug: true, updatedAt: true },
    });
    const productUrls = products.map((p: SitemapProduct) => ({
      url: `${baseUrl}/product/${p.slug}`,
      lastModified: p.updatedAt,
      changeFrequency: "weekly" as const,
      priority: 0.7 as const,
    }));

    // Dynamic Category URLs
    const categories = await prisma.category.findMany({
      select: { slug: true, updatedAt: true, _count: { select: { articles: true } } },
    });
    const categoryUrls = categories.flatMap((category: SitemapCategory) => [
      {
        url: `${baseUrl}/shop/${category.slug}`,
        lastModified: category.updatedAt,
        changeFrequency: "weekly" as const,
        priority: 0.6 as const,
      },
      ...(category._count.articles > 0
        ? [{
            url: `${baseUrl}/blog/category/${category.slug}`,
            lastModified: category.updatedAt,
            changeFrequency: "monthly" as const,
            priority: 0.5 as const,
          }]
        : []),
    ]);

    // Dynamic Article URLs (DB + Cornerstone Registry)
    const articles = await getAllPublishedArticles();
    const articleUrls = articles.map((a: Article) => ({
      url: `${baseUrl}/blog/${a.slug}`,
      lastModified: a.updatedAt,
      changeFrequency: "monthly" as const,
      priority: 0.5 as const,
    }));

    return [...staticUrls, ...productUrls, ...categoryUrls, ...articleUrls];
  } catch (error) {
    console.error("Failed to generate dynamic sitemap, returning static only:", error);
    return staticUrls;
  }
}
