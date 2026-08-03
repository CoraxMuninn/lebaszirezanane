import { z } from "zod";

/**
 * Server-side category input validation + hierarchy guards.
 *
 * The database also enforces the tree invariants via SQLite triggers (see
 * prisma/migrations/20260801000000_category_hierarchy/migration.sql); this
 * module is the application-level defense that produces clean Persian error
 * messages before a bad write ever reaches the database.
 */

export class CategoryValidationError extends Error {}

/** Validated input for creating/updating a category. */
export const categoryInputSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "نام دسته‌بندی الزامی است.")
    .max(120, "نام دسته‌بندی نمی‌تواند بیشتر از ۱۲۰ نویسه باشد."),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      "اسلاگ فقط می‌تواند حروف انگلیسی کوچک، اعداد و خط تیره داشته باشد.",
    )
    .max(120, "اسلاگ نمی‌تواند بیشتر از ۱۲۰ نویسه باشد."),
  // The admin form represents "no parent" (top-level category) as the empty
  // string (the value of the "main category" <option>), so an empty string is
  // normalised to `null` before validation. A non-empty, non-UUID value still
  // fails so typos are surfaced.
  parentId: z.preprocess(
    (value) => (value === "" || value === undefined ? null : value),
    z.string().uuid("دسته‌بندی مادر معتبر نیست.").nullable(),
  ),
  sortOrder: z.coerce.number().int("ترتیب چیدمان باید عدد صحیح باشد.").min(0).max(9999).default(0),
  seoContent: z
    .object({
      metaTitle: z.string().trim().max(180).nullable().optional(),
      metaDescription: z.string().trim().max(300).nullable().optional(),
      introText: z.string().trim().max(1000).nullable().optional(),
      buyingGuideTitle: z.string().trim().max(180).nullable().optional(),
      buyingGuide: z.union([z.array(z.string()), z.string()]).nullable().optional(),
      faqs: z
        .array(
          z.object({
            question: z.string().trim().min(1).max(300),
            answer: z.string().trim().min(1).max(2000),
            order: z.number().int().default(0).optional(),
          }),
        )
        .default([])
        .optional(),
    })
    .optional(),
});

export type CategoryInput = z.infer<typeof categoryInputSchema>;

type CategoryParentReader = {
  category: {
    findUnique(args: {
      where: { id: string };
      select: { parentId: true };
    }): Promise<{ parentId: string | null } | null>;
  };
};

/**
 * Throws if assigning `parentId` to `categoryId` would create an invalid
 * relationship (self-parent or a cycle). Walks the parent chain — O(depth).
 */
export async function assertNoCategoryCycle(
  db: CategoryParentReader,
  categoryId: string,
  parentId: string | null,
): Promise<void> {
  if (!parentId) return; // top-level is always valid
  if (parentId === categoryId) {
    throw new CategoryValidationError("یک دسته‌بندی نمی‌تواند والد خودش باشد.");
  }

  const visited = new Set<string>();
  let cursor: string | null = parentId;
  while (cursor) {
    if (cursor === categoryId) {
      throw new CategoryValidationError(
        "انتساب والد نامعتبر است: این دسته‌بندی در زنجیره والد انتخاب‌شده قرار دارد (ایجاد چرخه مجاز نیست).",
      );
    }
    if (visited.has(cursor)) break; // defensive: pre-existing data loop
    visited.add(cursor);

    const row = await db.category.findUnique({
      where: { id: cursor },
      select: { parentId: true },
    });
    if (!row) {
      throw new CategoryValidationError("دسته‌بندی مادر انتخاب‌شده یافت نشد.");
    }
    cursor = row.parentId;
  }
}
