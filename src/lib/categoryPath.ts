/**
 * Shared category-hierarchy helpers.
 *
 * Everything that renders a category (breadcrumbs, product cards, search
 * results, SEO metadata, structured data) derives the full parent→child
 * context from these helpers so the whole storefront speaks the same
 * hierarchy language.
 */

export interface CategoryLite {
  id: string;
  name: string;
  slug: string;
}

export interface CategoryWithParent extends CategoryLite {
  parent: CategoryLite | null;
}

export interface CategoryCrumb {
  id: string;
  name: string;
  slug: string;
}

/**
 * Full path from the root parent down to (and including) the given category.
 * `category` may have its `parent` relation loaded (or not — the chain simply
 * stops at the deepest loaded level).
 */
export function getCategoryPath(category: {
  id: string;
  name: string;
  slug: string;
  parent?: CategoryLite | null;
}): CategoryCrumb[] {
  const chain: CategoryCrumb[] = [];
  let current: { id: string; name: string; slug: string; parent?: CategoryLite | null } | null = category;
  const seen = new Set<string>();
  while (current && !seen.has(current.id)) {
    seen.add(current.id);
    chain.unshift({ id: current.id, name: current.name, slug: current.slug });
    current = current.parent ?? null;
  }
  return chain;
}

/**
 * Human-readable hierarchy label, e.g. `سوتین / فنردار` or just `سوتین`
 * for top-level categories. Used on product cards, sliders, wishlist chips
 * and search results so a subcategory is never shown without its parent.
 */
export function getCategoryDisplayName(category: {
  name: string;
  parent?: { name: string } | null;
}): string {
  return category.parent ? `${category.parent.name} / ${category.name}` : category.name;
}

/**
 * SEO title fragment for a category, e.g. `سوتین فنردار` (parent + child).
 */
export function getCategoryTitleFragment(category: {
  name: string;
  parent?: { name: string } | null;
}): string {
  return category.parent ? `${category.parent.name} ${category.name}` : category.name;
}

/**
 * Legacy slugs removed by the category-hierarchy migration. These URLs are
 * permanently redirected (see next.config.ts) so old bookmarks/backlinks keep
 * working. Map values are the current canonical slug.
 */
export const LEGACY_CATEGORY_SLUGS: Record<string, string> = {
  "padded-bras": "bras", // پددار — merged back into its parent سوتین
  "thong-panties": "thong-backless-panties", // لامبادا — merged into لامبادا و بکلس
  "backless-panties": "thong-backless-panties", // بدون پشت — merged into لامبادا و بکلس
};
