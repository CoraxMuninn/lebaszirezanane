import { z } from "zod";

export const shippingMethodInputSchema = z.object({
  id: z.string().min(1).optional(),
  code: z.string().trim().regex(/^[A-Za-z][A-Za-z0-9_-]*$/).optional(),
  name: z.string().trim().min(2).max(100),
  isEnabled: z.boolean(),
  estimatedMinDays: z.coerce.number().int().min(0).max(60),
  estimatedMaxDays: z.coerce.number().int().min(0).max(90),
}).refine((value) => value.estimatedMaxDays >= value.estimatedMinDays, {
  path: ["estimatedMaxDays"], message: "حداکثر زمان تحویل باید از حداقل کمتر نباشد.",
});

export const shippingZoneInputSchema = z.object({
  id: z.string().optional(),
  methodId: z.string().min(1),
  name: z.string().trim().min(2).max(100),
  provinces: z.array(z.string().trim().min(1)).min(1).max(50),
  price: z.coerce.number().int().min(0),
  freeShippingThreshold: z.union([z.coerce.number().int().min(0), z.null()]).optional(),
  freeShippingEnabled: z.boolean(),
  isEnabled: z.boolean(),
  priority: z.coerce.number().int().min(0).max(10_000),
});
