import type { Prisma } from "@/generated/prisma/client";
import {
  calculateProductStock,
  findInventorySelection,
  getInventoryItemKey,
  isProductAvailable,
  parseProductVariants,
} from "@/lib/inventory";
import { INVENTORY_CONFIG, INVENTORY_STATUSES } from "@/lib/inventoryConfig";
import type { ProductVariant } from "@/lib/types";
import {
  INVENTORY_LOG_SOURCES,
  recordInventoryChange,
  type InventoryLogSource,
} from "@/lib/inventoryLog";

export interface InventoryOrderLine {
  productId: string;
  title: string;
  color: string;
  size: string;
  quantity: number;
  price: number;
  image?: string;
  variantLabel?: string;
}

interface StoredOrderLine {
  productId: string;
  productTitleSnapshot: string;
  color: string;
  size: string;
  quantity: number;
}

interface InventoryProduct {
  id: string;
  title: string;
  basePrice: number;
  stock: number;
  variants: string;
}

export class InventoryValidationError extends Error {
  constructor(
    message: string,
    public readonly status = 409,
  ) {
    super(message);
    this.name = "InventoryValidationError";
  }
}

function reservationDurationMs(): number {
  const configuredMinutes = Number(
    process.env.INVENTORY_RESERVATION_MINUTES ?? INVENTORY_CONFIG.reservationMinutes,
  );
  const safeMinutes = Number.isFinite(configuredMinutes) && configuredMinutes > 0
    ? configuredMinutes
    : INVENTORY_CONFIG.reservationMinutes;
  return safeMinutes * 60 * 1000;
}

export function getInventoryReservationExpiry(now = new Date()): Date {
  return new Date(now.getTime() + reservationDurationMs());
}

function canonicalLineKey(productId: string, variant: ProductVariant, size: string): string {
  return getInventoryItemKey(productId, variant.color, size);
}

async function acquireInventoryLocks(
  tx: Prisma.TransactionClient,
  productIds: readonly string[],
): Promise<void> {
  const stableIds = [...new Set(productIds)].sort((left, right) => left.localeCompare(right));
  if (stableIds.length === 0) return;

  const existing = await tx.product.findMany({
    where: { id: { in: stableIds } },
    select: { id: true },
  });
  if (existing.length !== stableIds.length) {
    throw new InventoryValidationError("یک یا چند محصول سفارش در پایگاه داده یافت نشد.", 404);
  }

  for (const productId of stableIds) {
    await tx.inventoryLock.upsert({
      where: { productId },
      create: { productId },
      update: { lockedAt: new Date() },
    });
  }
}

async function loadInventoryProducts(
  tx: Prisma.TransactionClient,
  productIds: readonly string[],
): Promise<Map<string, InventoryProduct>> {
  const products = await tx.product.findMany({
    where: { id: { in: [...new Set(productIds)] } },
    select: { id: true, title: true, basePrice: true, stock: true, variants: true },
  });
  return new Map(products.map((product) => [product.id, product]));
}

async function findActiveReservedItems(
  tx: Prisma.TransactionClient,
  productIds: readonly string[],
  now: Date,
) {
  if (productIds.length === 0) return [];
  return tx.orderItem.findMany({
    where: {
      productId: { in: [...new Set(productIds)] },
      order: {
        status: "Pending",
        inventoryStatus: INVENTORY_STATUSES.pending,
        OR: [
          { inventoryExpiresAt: { gt: now } },
          { paymentStatus: "GatewayApproved" },
        ],
      },
    },
    select: {
      productId: true,
      color: true,
      size: true,
      quantity: true,
    },
  });
}

/**
 * Validate a new order against physical stock minus active pending-order
 * reservations. Locks and batched reads make concurrent order creation safe.
 * The authoritative per-SKU price is also written back to each line.
 */
export async function validateAndReserveOrderInventory(
  tx: Prisma.TransactionClient,
  lines: InventoryOrderLine[],
  now = new Date(),
): Promise<void> {
  const productIds = lines.map((line) => line.productId);
  await acquireInventoryLocks(tx, productIds);

  const products = await loadInventoryProducts(tx, productIds);
  const reservedItems = await findActiveReservedItems(tx, productIds, now);
  const variantsByProduct = new Map<string, ProductVariant[]>();

  for (const [productId, product] of products) {
    const variants = parseProductVariants(product.variants);
    if (variants.length === 0) {
      throw new InventoryValidationError(`داده‌های انبار محصول «${product.title}» معتبر نیست.`);
    }
    if (!isProductAvailable({ stock: product.stock, variants })) {
      throw new InventoryValidationError(`محصول «${product.title}» در حال حاضر ناموجود است.`);
    }
    variantsByProduct.set(productId, variants);
  }

  const reservedBySku = new Map<string, number>();
  for (const reserved of reservedItems) {
    const variants = variantsByProduct.get(reserved.productId) ?? [];
    const resolved = findInventorySelection(variants, reserved.color, reserved.size);
    if (!resolved) continue;
    const key = canonicalLineKey(reserved.productId, resolved.variant, reserved.size);
    reservedBySku.set(key, (reservedBySku.get(key) ?? 0) + reserved.quantity);
  }

  const requestedBySku = new Map<string, number>();
  for (const line of lines) {
    if (!Number.isInteger(line.quantity) || line.quantity <= 0) {
      throw new InventoryValidationError("تعداد هر قلم سفارش باید یک عدد صحیح بیشتر از صفر باشد.", 400);
    }

    const product = products.get(line.productId);
    const variants = variantsByProduct.get(line.productId);
    if (!product || !variants) {
      throw new InventoryValidationError(`محصول «${line.title}» یافت نشد.`, 404);
    }

    line.title = product.title;
    const resolved = findInventorySelection(variants, line.color, line.size);
    if (!resolved) {
      throw new InventoryValidationError(
        `رنگ یا سایز انتخاب‌شده برای محصول «${product.title}» دیگر موجود نیست.`,
      );
    }

    const size = resolved.size;
    line.price = size.priceOverride ?? product.basePrice;
    line.image = resolved.variant.images[0];
    line.variantLabel = `${resolved.variant.colorName} / ${line.size}`;
    const key = canonicalLineKey(line.productId, resolved.variant, line.size);
    requestedBySku.set(key, (requestedBySku.get(key) ?? 0) + line.quantity);
  }

  for (const line of lines) {
    const product = products.get(line.productId)!;
    const variants = variantsByProduct.get(line.productId)!;
    const resolved = findInventorySelection(variants, line.color, line.size)!;
    const size = resolved.size;
    const key = canonicalLineKey(line.productId, resolved.variant, line.size);
    const available = Math.max(0, size.stock - (reservedBySku.get(key) ?? 0));
    const requested = requestedBySku.get(key) ?? 0;

    if (requested > available) {
      throw new InventoryValidationError(
        `موجودی «${product.title}»، رنگ ${resolved.variant.colorName}، سایز ${line.size} کافی نیست. موجودی قابل سفارش: ${available} عدد.`,
      );
    }
  }
}

async function mutatePhysicalInventory(
  tx: Prisma.TransactionClient,
  items: readonly StoredOrderLine[],
  direction: "decrement" | "restore",
  audit: {
    orderId: string;
    source: InventoryLogSource;
    reason: string;
  },
): Promise<void> {
  const productIds = items.map((item) => item.productId);
  const products = await loadInventoryProducts(tx, productIds);
  const itemsByProduct = new Map<string, StoredOrderLine[]>();

  for (const item of items) {
    const current = itemsByProduct.get(item.productId) ?? [];
    current.push(item);
    itemsByProduct.set(item.productId, current);
  }

  for (const productId of [...new Set(productIds)].sort((left, right) => left.localeCompare(right))) {
    const product = products.get(productId);
    if (!product) {
      throw new InventoryValidationError("محصول یکی از اقلام سفارش یافت نشد.", 404);
    }

    const variants = parseProductVariants(product.variants);
    const requestedBySku = new Map<string, number>();

    for (const item of itemsByProduct.get(productId) ?? []) {
      const resolved = findInventorySelection(variants, item.color, item.size);
      if (!resolved) {
        throw new InventoryValidationError(
          `ساختار انبار «${product.title}» برای رنگ ${item.color} و سایز ${item.size} تغییر کرده است.`,
        );
      }
      const key = canonicalLineKey(productId, resolved.variant, item.size);
      requestedBySku.set(key, (requestedBySku.get(key) ?? 0) + item.quantity);
    }

    for (const item of itemsByProduct.get(productId) ?? []) {
      const resolved = findInventorySelection(variants, item.color, item.size)!;
      const size = resolved.size;
      const key = canonicalLineKey(productId, resolved.variant, item.size);
      const quantity = requestedBySku.get(key);
      if (quantity === undefined) continue;
      requestedBySku.delete(key);

      if (direction === "decrement") {
        if (size.stock < quantity) {
          throw new InventoryValidationError(
            `موجودی «${product.title}»، رنگ ${resolved.variant.colorName}، سایز ${item.size} کافی نیست. موجودی فعلی: ${size.stock} عدد.`,
          );
        }
        size.stock -= quantity;
      } else {
        size.stock += quantity;
      }
    }

    const nextStock = calculateProductStock(variants);
    await tx.product.update({
      where: { id: productId },
      data: {
        variants: JSON.stringify(variants),
        stock: nextStock,
      },
    });
    await recordInventoryChange(tx, {
      productId,
      productTitle: product.title,
      previousQuantity: product.stock,
      newQuantity: nextStock,
      reason: audit.reason,
      source: audit.source,
      orderId: audit.orderId,
    });
  }
}

/** Deduct physical stock exactly once while atomically finalizing payment. */
export async function finalizePaidOrderInventory(
  tx: Prisma.TransactionClient,
  orderId: string,
  paymentRefId: string | null,
) {
  const initial = await tx.order.findUnique({
    where: { id: orderId },
    include: { items: true },
  });
  if (!initial) throw new InventoryValidationError("سفارش یافت نشد.", 404);
  if (initial.paymentStatus === "Paid" && initial.inventoryStatus === INVENTORY_STATUSES.deducted) {
    return initial;
  }

  await acquireInventoryLocks(tx, initial.items.map((item) => item.productId));
  const order = await tx.order.findUnique({
    where: { id: orderId },
    include: { items: true },
  });
  if (!order) throw new InventoryValidationError("سفارش یافت نشد.", 404);
  if (order.paymentStatus === "Paid" && order.inventoryStatus === INVENTORY_STATUSES.deducted) {
    return order;
  }
  if (order.status !== "Pending") {
    throw new InventoryValidationError("این سفارش دیگر در وضعیت قابل پرداخت نیست.");
  }

  if (order.inventoryStatus === INVENTORY_STATUSES.pending) {
    await mutatePhysicalInventory(tx, order.items, "decrement", {
      orderId,
      source: INVENTORY_LOG_SOURCES.orderDeduction,
      reason: "کسر موجودی پس از تایید پرداخت سفارش",
    });
  } else if (order.inventoryStatus !== INVENTORY_STATUSES.deducted) {
    throw new InventoryValidationError("رزرو انبار این سفارش قبلاً آزاد شده است.");
  }

  const updated = await tx.order.updateMany({
    where: { id: orderId, status: "Pending" },
    data: {
      status: "Processing",
      paymentStatus: "Paid",
      shippingStatus: "Preparing",
      inventoryStatus: INVENTORY_STATUSES.deducted,
      inventoryExpiresAt: null,
      ...(paymentRefId ? { paymentRefId } : {}),
    },
  });
  if (updated.count !== 1) {
    throw new InventoryValidationError("وضعیت سفارش همزمان تغییر کرده است؛ دوباره بررسی کنید.");
  }

  return tx.order.findUniqueOrThrow({
    where: { id: orderId },
    include: { items: true },
  });
}

/** Failed payment never reduces stock; legacy pre-deducted orders are restored. */
export async function finalizeFailedOrderInventory(
  tx: Prisma.TransactionClient,
  orderId: string,
) {
  const initial = await tx.order.findUnique({
    where: { id: orderId },
    include: { items: true },
  });
  if (!initial) throw new InventoryValidationError("سفارش یافت نشد.", 404);
  if (initial.status === "Cancelled") return initial;
  if (initial.paymentStatus === "Paid") return initial;

  if (initial.inventoryStatus === INVENTORY_STATUSES.deducted) {
    await acquireInventoryLocks(tx, initial.items.map((item) => item.productId));
    await mutatePhysicalInventory(tx, initial.items, "restore", {
      orderId,
      source: INVENTORY_LOG_SOURCES.paymentFailureRestoration,
      reason: "بازگردانی موجودی پس از ناموفق شدن پرداخت",
    });
  }

  return tx.order.update({
    where: { id: orderId },
    data: {
      status: "Cancelled",
      paymentStatus: "Failed",
      shippingStatus: "Cancelled",
      inventoryStatus:
        initial.inventoryStatus === INVENTORY_STATUSES.deducted
          ? INVENTORY_STATUSES.restored
          : INVENTORY_STATUSES.released,
      inventoryExpiresAt: null,
    },
    include: { items: true },
  });
}

/** Admin cancellation/restoration is transactional and idempotent. */
export async function cancelOrderInventory(
  tx: Prisma.TransactionClient,
  orderId: string,
) {
  const order = await tx.order.findUnique({
    where: { id: orderId },
    include: { items: true },
  });
  if (!order) throw new InventoryValidationError("سفارش یافت نشد.", 404);
  if (order.status === "Cancelled") return order;

  if (order.inventoryStatus === INVENTORY_STATUSES.deducted) {
    await acquireInventoryLocks(tx, order.items.map((item) => item.productId));
    await mutatePhysicalInventory(tx, order.items, "restore", {
      orderId,
      source: INVENTORY_LOG_SOURCES.orderCancellationRestoration,
      reason: "بازگردانی موجودی پس از لغو سفارش",
    });
  }

  return tx.order.update({
    where: { id: orderId },
    data: {
      status: "Cancelled",
      shippingStatus: "Cancelled",
      inventoryStatus:
        order.inventoryStatus === INVENTORY_STATUSES.deducted
          ? INVENTORY_STATUSES.restored
          : INVENTORY_STATUSES.released,
      inventoryExpiresAt: null,
    },
    include: { items: true },
  });
}

/** Prevent an admin stock edit from undercutting active checkout reservations. */
export async function validateInventoryEditAgainstReservations(
  tx: Prisma.TransactionClient,
  productId: string,
  variants: ProductVariant[],
): Promise<void> {
  await acquireInventoryLocks(tx, [productId]);
  const reserved = await findActiveReservedItems(tx, [productId], new Date());
  const reservedBySku = new Map<string, number>();

  for (const item of reserved) {
    const resolved = findInventorySelection(variants, item.color, item.size);
    if (!resolved) {
      throw new InventoryValidationError(
        "این رنگ یا سایز در یک سفارش در انتظار پرداخت رزرو شده و فعلاً قابل حذف نیست.",
      );
    }
    const key = canonicalLineKey(productId, resolved.variant, item.size);
    reservedBySku.set(key, (reservedBySku.get(key) ?? 0) + item.quantity);
  }

  for (const [key, quantity] of reservedBySku) {
    const [, color, size] = key.split("\u001f");
    const resolved = findInventorySelection(variants, color, size);
    const available = resolved?.size.stock ?? 0;
    if (available < quantity) {
      throw new InventoryValidationError(
        `موجودی رنگ ${resolved?.variant.colorName ?? color}، سایز ${size} کمتر از ${quantity} عدد رزروشده است.`,
      );
    }
  }
}
