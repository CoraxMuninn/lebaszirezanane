import type { Prisma } from "@/generated/prisma/client";

export const INVENTORY_LOG_SOURCES = Object.freeze({
  initialBaseline: "InitialBaseline",
  productCreated: "ProductCreated",
  manualUpdate: "ManualUpdate",
  orderDeduction: "OrderDeduction",
  orderCancellationRestoration: "OrderCancellationRestoration",
  paymentFailureRestoration: "PaymentFailureRestoration",
} as const);

export type InventoryLogSource =
  (typeof INVENTORY_LOG_SOURCES)[keyof typeof INVENTORY_LOG_SOURCES];

type InventoryLogDb = Pick<Prisma.TransactionClient, "inventoryLog">;

export interface InventoryChangeInput {
  productId: string;
  productTitle: string;
  previousQuantity: number;
  newQuantity: number;
  reason: string;
  source: InventoryLogSource;
  actorId?: string | null;
  orderId?: string | null;
  recordUnchanged?: boolean;
}

/**
 * Append an immutable product-level inventory audit entry. This never mutates
 * stock and therefore cannot become a second inventory source of truth.
 */
export async function recordInventoryChange(
  db: InventoryLogDb,
  input: InventoryChangeInput,
): Promise<void> {
  if (!Number.isInteger(input.previousQuantity) || input.previousQuantity < 0) {
    throw new Error("Previous inventory quantity must be a non-negative integer.");
  }
  if (!Number.isInteger(input.newQuantity) || input.newQuantity < 0) {
    throw new Error("New inventory quantity must be a non-negative integer.");
  }
  if (input.previousQuantity === input.newQuantity && !input.recordUnchanged) return;

  await db.inventoryLog.create({
    data: {
      productId: input.productId,
      productTitleSnapshot: input.productTitle,
      previousQuantity: input.previousQuantity,
      newQuantity: input.newQuantity,
      reason: input.reason,
      source: input.source,
      actorId: input.actorId ?? null,
      orderId: input.orderId ?? null,
    },
  });
}
