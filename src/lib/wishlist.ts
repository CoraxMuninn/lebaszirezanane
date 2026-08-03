import { z } from "zod";

export const wishlistIdSchema = z.uuid();
export const wishlistIdsSchema = z.array(wishlistIdSchema).max(100);
export const guestWishlistPayloadSchema = z.array(z.unknown()).max(100);

export function parseWishlistIds(value: string | unknown): string[] {
  try {
    const source = typeof value === "string" ? (JSON.parse(value) as unknown) : value;
    if (!Array.isArray(source)) return [];
    const valid = source.filter((item): item is string => wishlistIdSchema.safeParse(item).success);
    return [...new Set(valid)].slice(0, 100);
  } catch {
    return [];
  }
}
