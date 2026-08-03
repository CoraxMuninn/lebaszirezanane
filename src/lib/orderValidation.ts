import { z } from "zod";

const cartItemSchema = z.object({
  productId: z.uuid("شناسه محصول معتبر نیست."),
  title: z.string().trim().min(1).max(200),
  color: z.string().trim().min(1).max(100),
  size: z.string().trim().min(1).max(40),
  quantity: z.coerce.number().int().min(1).max(99),
  price: z.coerce.number().nonnegative().default(0),
  image: z.string().max(2_000).optional(),
  variantLabel: z.string().max(200).optional(),
  originalPrice: z.number().optional(),
  promotionId: z.string().nullable().optional(),
  promotionName: z.string().nullable().optional(),
  promotionDiscountAmount: z.number().optional(),
});

const shippingAddressSchema = z.object({
  id: z.string().max(100).optional(),
  title: z.string().max(100).optional(),
  receiver: z.string().trim().min(2).max(120),
  phone: z.string().regex(/^09\d{9}$/, "شماره گیرنده معتبر نیست."),
  province: z.string().trim().min(1).max(100),
  city: z.string().trim().min(1).max(100),
  address: z.string().trim().min(5).max(1_000),
  postalCode: z.string().regex(/^\d{10}$/, "کد پستی معتبر نیست."),
});

export const orderCreateSchema = z.object({
  checkoutToken: z.uuid("شناسه یکتای پرداخت معتبر نیست."),
  items: z.array(cartItemSchema).min(1, "سبد خرید خالی است.").max(100),
  address: shippingAddressSchema,
  discreetShipping: z.boolean().default(false),
  discountCodeId: z.union([z.uuid(), z.null()]).optional(),
});

export const paymentVerifySchema = z.object({
  orderId: z.uuid("شناسه سفارش معتبر نیست."),
  authority: z.string().trim().min(3).max(200),
});

export const mockGatewaySchema = paymentVerifySchema.extend({
  result: z.enum(["OK", "CANCEL"]),
});
