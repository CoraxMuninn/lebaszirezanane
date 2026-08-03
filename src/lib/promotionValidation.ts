import { z } from "zod";

export const PROMOTION_CAMPAIGN_TYPES = [
  "Percentage", "Fixed", "FlashSale", "Seasonal", "Featured", "LimitedTime",
] as const;
export const PROMOTION_SCOPES = ["Global", "Category", "Product"] as const;

export const promotionInputSchema = z.object({
  name: z.string().trim().min(2).max(120),
  description: z.string().trim().max(1_000).default(""),
  campaignType: z.enum(PROMOTION_CAMPAIGN_TYPES),
  discountType: z.enum(["Percent", "Fixed"]),
  value: z.coerce.number().int().positive(),
  scope: z.enum(PROMOTION_SCOPES),
  startsAt: z.coerce.date(),
  endsAt: z.coerce.date(),
  isActive: z.boolean().default(true),
  priority: z.coerce.number().int().min(0).max(10_000).default(0),
  featuredBadge: z.boolean().default(false),
  badgeText: z.string().trim().min(1).max(40),
  badgeColor: z.string().regex(/^#[0-9A-F]{6}$/i),
  bannerColor: z.string().regex(/^#[0-9A-F]{6}$/i),
  stackingEnabled: z.boolean().default(false),
  categoryIds: z.array(z.uuid()).max(100).default([]),
  productIds: z.array(z.uuid()).max(500).default([]),
}).superRefine((value, context) => {
  if (value.endsAt <= value.startsAt) context.addIssue({ code: "custom", path: ["endsAt"], message: "زمان پایان باید بعد از شروع باشد." });
  if (value.discountType === "Percent" && value.value > 100) context.addIssue({ code: "custom", path: ["value"], message: "درصد تخفیف نمی‌تواند بیش از ۱۰۰ باشد." });
  if (value.scope === "Category" && value.categoryIds.length === 0) context.addIssue({ code: "custom", path: ["categoryIds"], message: "حداقل یک دسته انتخاب کنید." });
  if (value.scope === "Product" && value.productIds.length === 0) context.addIssue({ code: "custom", path: ["productIds"], message: "حداقل یک محصول انتخاب کنید." });
});

export type PromotionInput = z.infer<typeof promotionInputSchema>;
