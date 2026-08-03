import { z } from "zod";
import { calculateProductStock } from "@/lib/inventory";
import {
  normalizeProductColorInput,
  resolveProductColor,
  toStoredProductColor,
} from "@/lib/productColors";

const stockQuantity = z.coerce
  .number()
  .int("موجودی باید یک عدد صحیح باشد.")
  .min(0, "موجودی نمی‌تواند منفی باشد.")
  .default(0);

const variantSizeSchema = z.object({
  size: z.string().trim().min(1, "نام سایز الزامی است.").max(40),
  stock: stockQuantity,
  sku: z.string().trim().min(1, "کد SKU الزامی است.").max(100),
  priceOverride: z
    .union([z.number().int().min(0), z.null()])
    .default(null),
});

const productColorKeySchema = z
  .string()
  .transform(normalizeProductColorInput)
  .pipe(z.string().min(1, "نام رنگ الزامی است.").max(60))
  .refine(
    (color) => resolveProductColor(color) !== null,
    "رنگ واردشده معتبر نیست. یک نام رنگ Tailwind (مانند emerald یا rose) یا یک کد Hex معتبر (مانند #D9A8A0) وارد کنید.",
  );

const productVariantSchema = z
  .object({
    color: productColorKeySchema,
    colorName: z.string().trim().min(1, "نام نمایشی رنگ الزامی است.").max(100),
    images: z.array(z.string().trim().min(1).max(2_000)).max(12).default([]),
    sizes: z
      .array(variantSizeSchema)
      .min(1, "برای هر رنگ حداقل یک سایز و موجودی تعریف کنید."),
  })
  .transform((variant) => {
    const resolved = resolveProductColor(variant.color);
    if (!resolved) {
      throw new Error("Product color validation invariant failed.");
    }
    return { ...variant, ...toStoredProductColor(resolved) };
  });

function parseJsonValue(value: unknown): unknown {
  if (typeof value !== "string") return value;
  try {
    return JSON.parse(value) as unknown;
  } catch {
    return value;
  }
}

const variantsSchema = z
  .preprocess(
    parseJsonValue,
    z.array(productVariantSchema).min(1, "حداقل یک رنگ، سایز و موجودی برای محصول تعریف کنید."),
  )
  .superRefine((variants, context) => {
    const colorKeys = new Set<string>();
    variants.forEach((variant, variantIndex) => {
      if (colorKeys.has(variant.color)) {
        context.addIssue({
          code: "custom",
          message: "کد رنگ‌های محصول باید یکتا باشند.",
          path: [variantIndex, "color"],
        });
      }
      colorKeys.add(variant.color);

      const sizes = new Set<string>();
      variant.sizes.forEach((size, sizeIndex) => {
        if (sizes.has(size.size)) {
          context.addIssue({
            code: "custom",
            message: `سایز ${size.size} برای رنگ ${variant.colorName} تکراری است.`,
            path: [variantIndex, "sizes", sizeIndex, "size"],
          });
        }
        sizes.add(size.size);
      });
    });
  });

const faqSchema = z.preprocess(
  parseJsonValue,
  z
    .array(
      z.object({
        question: z.string().trim().min(1).max(300),
        answer: z.string().trim().min(1).max(2_000),
      }),
    )
    .max(30)
    .default([]),
);

export const productInputSchema = z.object({
  title: z.string().trim().min(2).max(180),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .min(2)
    .max(160)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "اسلاگ محصول معتبر نیست."),
  description: z.string().trim().min(5).max(50_000),
  categoryId: z.uuid("دسته‌بندی محصول معتبر نیست."),
  basePrice: z.coerce.number().int().min(0, "قیمت محصول نمی‌تواند منفی باشد."),
  metaTitle: z.string().trim().max(70).default("").transform((value) => value || null),
  metaDescription: z.string().trim().max(170).default("").transform((value) => value || null),
  canonicalUrl: z.string().trim().max(500).default("").refine((value) => !value || /^https?:\/\//i.test(value), "نشانی Canonical معتبر نیست.").transform((value) => value || null),
  indexStatus: z.boolean().default(true),
  published: z.boolean(),
  featured: z.boolean(),
  variants: variantsSchema,
  faq: faqSchema,
});

export type ProductInput = z.infer<typeof productInputSchema>;

export function toProductPersistenceData(input: ProductInput) {
  return {
    title: input.title,
    slug: input.slug,
    description: input.description,
    categoryId: input.categoryId,
    basePrice: input.basePrice,
    metaTitle: input.metaTitle,
    metaDescription: input.metaDescription,
    canonicalUrl: input.canonicalUrl,
    indexStatus: input.indexStatus,
    stock: calculateProductStock(input.variants),
    published: input.published,
    featured: input.featured,
    variants: JSON.stringify(input.variants),
    faq: JSON.stringify(input.faq),
  };
}
