import "server-only";
import { prisma } from "@/lib/prisma";
import {
  CATEGORY_CONTENT_REGISTRY,
  type CategoryContent,
} from "./categoryContent";

/**
 * Server-side query helper for dynamic Category & Subcategory SEO content.
 *
 * Checks the database for admin-managed `CategoryContent` and `CategoryFAQ` rows.
 * If present in DB, returns the dynamic database content.
 * Otherwise, falls back cleanly to the static `CATEGORY_CONTENT_REGISTRY`
 * so zero existing SEO copy, buying guides, or FAQs are ever lost.
 */
export async function getCategorySeoContent(
  slug: string,
): Promise<CategoryContent | null> {
  if (!slug) return null;

  try {
    const cat = await prisma.category.findUnique({
      where: { slug },
      include: {
        seoContent: {
          include: {
            faqs: {
              orderBy: { order: "asc" },
            },
          },
        },
      },
    });

    if (cat && cat.seoContent) {
      const seo = cat.seoContent;
      let buyingGuideArr: string[] = [];
      if (seo.buyingGuide) {
        try {
          const parsed = JSON.parse(seo.buyingGuide);
          if (Array.isArray(parsed)) {
            buyingGuideArr = parsed.filter(
              (item): item is string => typeof item === "string",
            );
          } else {
            buyingGuideArr = [String(seo.buyingGuide)];
          }
        } catch {
          buyingGuideArr = [String(seo.buyingGuide)];
        }
      }

      return {
        slug: cat.slug,
        metaTitle: seo.metaTitle || cat.name,
        metaDescription: seo.metaDescription || "",
        introText: seo.introText || "",
        buyingGuideTitle:
          seo.buyingGuideTitle || `راهنمای خرید ${cat.name}`,
        buyingGuide: buyingGuideArr,
        faqItems: (seo.faqs || []).map((f) => ({
          question: f.question,
          answer: f.answer,
        })),
        seoKeywords: [],
        internalLinks: [],
      };
    }
  } catch {
    // Fallback to static registry if database is unreachable
  }

  return CATEGORY_CONTENT_REGISTRY[slug] ?? null;
}
