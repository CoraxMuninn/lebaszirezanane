import { z } from "zod";

export const DISCOUNT_TYPES = ["Percent", "Fixed"] as const;

export const discountInputSchema = z
  .object({
    code: z
      .string()
      .trim()
      .toUpperCase()
      .min(3)
      .max(32)
      .regex(/^[A-Z0-9_-]+$/, "کد تخفیف فقط می‌تواند شامل حروف انگلیسی، عدد، خط تیره و زیرخط باشد."),
    type: z.enum(DISCOUNT_TYPES),
    value: z.coerce.number().int().positive("مقدار تخفیف باید بیشتر از صفر باشد."),
    minimumPurchaseAmount: z.coerce.number().int().min(0, "حداقل خرید نمی‌تواند منفی باشد.").default(0),
    startsAt: z.coerce.date(),
    expiresAt: z.coerce.date(),
    usageLimit: z.coerce.number().int().positive("سقف استفاده باید بیشتر از صفر باشد."),
    isActive: z.boolean().default(true),
  })
  .superRefine((value, context) => {
    if (value.type === "Percent" && value.value > 100) {
      context.addIssue({ code: "custom", path: ["value"], message: "تخفیف درصدی نمی‌تواند بیشتر از ۱۰۰ درصد باشد." });
    }
    if (value.expiresAt <= value.startsAt) {
      context.addIssue({ code: "custom", path: ["expiresAt"], message: "تاریخ پایان باید بعد از تاریخ شروع باشد." });
    }
  });

export type DiscountInput = z.infer<typeof discountInputSchema>;

export function toDiscountPersistenceData(input: DiscountInput) {
  return {
    code: input.code,
    type: input.type,
    value: input.value,
    minimumPurchaseAmount: input.minimumPurchaseAmount,
    startsAt: input.startsAt,
    expiresAt: input.expiresAt,
    usageLimit: input.usageLimit,
    isActive: input.isActive,
  };
}
