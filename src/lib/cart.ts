import { z } from "zod";
import type { CartItem } from "@/lib/types";

const persistedCartItemSchema = z.object({
  productId: z.uuid(),
  title: z.string().trim().min(1).max(200),
  color: z.string().trim().min(1).max(100),
  size: z.string().trim().min(1).max(40),
  quantity: z.number().int().min(1).max(99),
  price: z.number().int().nonnegative(),
  image: z.string().trim().min(1).max(2_000),
  availableStock: z.number().int().nonnegative().optional(),
  inventoryChecked: z.boolean().optional(),
});

export const persistedCartSchema = z.array(persistedCartItemSchema).max(100);

/** Parse user-owned persisted cart JSON without allowing malformed rows through. */
export function parsePersistedCart(value: string | unknown): CartItem[] {
  try {
    const source = typeof value === "string" ? (JSON.parse(value) as unknown) : value;
    const parsed = persistedCartSchema.safeParse(source);
    return parsed.success ? parsed.data : [];
  } catch {
    return [];
  }
}

export function serializePersistedCart(items: readonly CartItem[]): string {
  return JSON.stringify(persistedCartSchema.parse(items));
}
