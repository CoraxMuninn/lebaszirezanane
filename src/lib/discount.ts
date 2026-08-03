import { PrismaClient, Prisma } from "../generated/prisma/client";

/**
 * Shared discount business logic.
 *
 * All discount checks are performed on the SERVER, inside a Prisma transaction
 * supplied by the caller (so they share the same atomic context as the order
 * write). The client is never trusted: the discount amount and order total are
 * recomputed here from the discount definition + cart items.
 *
 * The "one discount code per user" rule has two layers of protection:
 *   1. A pre-check (`findUnique` on the compound unique) for the normal case.
 *   2. The database `@@unique([userId, discountCodeId])` constraint, which is
 *      the final guard against duplicate usage even under concurrent requests
 *      (surfaced to callers as a Prisma P2002 error).
 */

export interface DiscountValidationInput {
  userId: string;
  discountCodeId: string | null | undefined;
  /** Cart line items; only `price` and `quantity` are used for the math. */
  items: { price?: number; quantity?: number }[];
}

export interface DiscountValidationResult {
  discountCodeId: string;
  discountAmount: number;
}

// Pricing math is shared with the storefront via `lib/pricing` so the cart,
// checkout and server order APIs always agree on the same rules.
import {
  computeSubtotal,
  computeDiscountAmount as computePricingDiscountAmount,
} from "./pricing";
import { formatToman } from "@/lib/formatPrice";
export { computeSubtotal };

export interface DiscountRule {
  type: string;
  value: number;
  minimumPurchaseAmount: number;
  startsAt: Date;
  expiresAt: Date;
  usageLimit: number;
  isActive: boolean;
}

export function getDiscountRuleError(
  rule: DiscountRule,
  input: { subtotal: number; activeUsageCount: number; alreadyUsed: boolean; now?: Date },
): string | null {
  const now = input.now ?? new Date();
  if (!rule.isActive) return "این کد تخفیف غیرفعال شده است";
  if (rule.startsAt > now) return "زمان شروع استفاده از این کد فرا نرسیده است";
  if (rule.expiresAt < now) return "این کد تخفیف منقضی شده است";
  if (rule.type !== "Percent" && rule.type !== "Fixed") return "نوع کد تخفیف معتبر نیست";
  if (!Number.isInteger(rule.value) || rule.value <= 0) return "مقدار کد تخفیف معتبر نیست";
  if (rule.type === "Percent" && rule.value > 100) return "درصد تخفیف معتبر نیست";
  if (input.subtotal < rule.minimumPurchaseAmount) {
    return `حداقل مبلغ خرید برای این کد ${formatToman(rule.minimumPurchaseAmount)} تومان است`;
  }
  if (input.activeUsageCount >= rule.usageLimit) return "سقف استفاده از این کد تخفیف به پایان رسیده است";
  if (input.alreadyUsed) return "شما قبلاً از این کد تخفیف استفاده کرده‌اید.";
  return null;
}

/** Authoritative discount amount for a given validated code + subtotal. */
export function computeDiscountAmount(subtotal: number, type: string, value: number): number {
  return computePricingDiscountAmount(subtotal, { type, value });
}

/** Authoritative order totals derived entirely from server-side inputs. */
export function computeOrderTotals(
  items: { price?: number; quantity?: number }[],
  discountAmount: number,
  shippingCost = 0,
) {
  const subtotal = computeSubtotal(items);
  const totalAmount = Math.max(0, subtotal - discountAmount + shippingCost);
  return { subtotal, shippingCost, totalAmount };
}

/**
 * Validates a discount code for a specific user inside an existing Prisma
 * transaction and returns the authoritative discount amount.
 *
 * Throws a Persian error message on any validation failure (non-active code,
 * not started / expired, usage limit reached, or already redeemed by user).
 *
 * NOTE: This does NOT create the `DiscountCodeUsage` row. That must happen
 * AFTER the `Order` is created (so we can link `orderId`) and still within the
 * same transaction. The DB unique constraint remains the final guard.
 */
export async function validateDiscountForUser(
  tx: Prisma.TransactionClient,
  { userId, discountCodeId, items }: DiscountValidationInput
): Promise<DiscountValidationResult> {
  if (!discountCodeId) {
    throw new Error("کد تخفیف نامعتبر است");
  }

  const [code, existing, activeUsageCount] = await Promise.all([
    tx.discountCode.findUnique({ where: { id: discountCodeId } }),
    tx.discountCodeUsage.findUnique({
      where: { userId_discountCodeId: { userId, discountCodeId } },
    }),
    tx.discountCodeUsage.count({
      where: { discountCodeId, status: { in: ["Reserved", "Redeemed"] } },
    }),
  ]);
  if (!code) throw new Error("کد تخفیف وارد شده وجود ندارد");

  const subtotal = computeSubtotal(items);
  const ruleError = getDiscountRuleError(code, {
    subtotal,
    activeUsageCount,
    alreadyUsed: Boolean(existing),
  });
  if (ruleError) throw new Error(ruleError);

  const discountAmount = computeDiscountAmount(subtotal, code.type, code.value);

  return { discountCodeId: code.id, discountAmount };
}

/** Convert a reserved usage into a redeemed usage exactly once after payment. */
export async function finalizeOrderDiscount(
  tx: Prisma.TransactionClient,
  orderId: string,
): Promise<void> {
  const order = await tx.order.findUnique({
    where: { id: orderId },
    select: { discountCodeId: true },
  });
  if (!order?.discountCodeId) return;
  const usage = await tx.discountCodeUsage.findFirst({
    where: { orderId, discountCodeId: order.discountCodeId },
  });
  if (!usage || usage.status === "Redeemed") return;

  const code = await tx.discountCode.findUniqueOrThrow({ where: { id: order.discountCodeId } });
  const redeemedCount = await tx.discountCodeUsage.count({
    where: { discountCodeId: code.id, status: "Redeemed" },
  });
  if (redeemedCount >= code.usageLimit) {
    throw new Error("سقف استفاده از کد تخفیف در زمان پرداخت تکمیل شده است.");
  }
  await tx.discountCodeUsage.update({
    where: { id: usage.id },
    data: { status: "Redeemed" },
  });
  await tx.discountCode.update({
    where: { id: code.id },
    data: { timesUsed: { increment: 1 } },
  });
}

/** Failed/unpaid cancellation releases the unique per-user reservation. */
export async function releaseOrderDiscount(
  tx: Prisma.TransactionClient,
  orderId: string,
): Promise<void> {
  await tx.discountCodeUsage.deleteMany({
    where: { orderId, status: "Reserved" },
  });
}

/**
 * True when a Prisma error is the duplicate-usage unique-constraint violation.
 *
 * Prisma 7 (driver-adapter era) changed the P2002 `meta` shape: the constraint
 * fields are no longer exposed as `meta.target`; instead they live under
 * `meta.driverAdapterError.cause.constraint.fields` (with a human-readable
 * `originalMessage`). We handle both the legacy (`meta.target`) and the v7
 * (`driverAdapterError`) shapes so this stays correct across Prisma versions.
 */
export function isDuplicateUsageError(error: unknown): boolean {
  const e = error as {
    code?: string;
    meta?: {
      target?: unknown;
      driverAdapterError?: {
        cause?: {
          kind?: string;
          constraint?: { fields?: string[] };
          originalMessage?: string;
        };
      };
    };
  };
  if (e?.code !== "P2002") return false;

  const daCause = e.meta?.driverAdapterError?.cause;
  if (daCause?.kind === "UniqueConstraintViolation") {
    const fields = daCause.constraint?.fields ?? [];
    if (fields.includes("userId") && fields.includes("discountCodeId")) return true;
    // Fallback to the message when the engine didn't enumerate the fields.
    if (
      daCause.originalMessage &&
      daCause.originalMessage.includes("userId") &&
      daCause.originalMessage.includes("discountCodeId")
    ) {
      return true;
    }
  }

  // Legacy Prisma 6 shape (meta.target):
  const target = e.meta?.target;
  if (typeof target === "string") {
    return target.includes("userId") && target.includes("discountCodeId");
  }
  if (Array.isArray(target)) {
    const fields = target.map(String);
    return (
      fields.includes("userId_discountCodeId") ||
      (fields.includes("userId") && fields.includes("discountCodeId"))
    );
  }
  return false;
}

/**
 * Translates a failed order-creation transaction into the clear Persian
 * "already used" message when the failure was caused by redeeming a discount
 * code more than once. Returns `null` when the error is unrelated.
 *
 * SQLite race-condition handling:
 *  - SQLite reports unique-constraint violations as `P2002`.
 *  - Under concurrent requests, SQLite may surface the conflict as `P1008`
 *    (database busy / timeout), `P2034` (write conflict), or another error
 *    instead of `P2002`.
 *  In all cases we fall back to the AUTHORITATIVE on-disk state: the usage row
 *  is written LAST in the transaction, so if a `DiscountCodeUsage` row already
 *  exists for this user+code (created by this or a winning concurrent request),
 *  the redemption was a duplicate and we report it clearly. Errors that occur
 *  before that point (e.g. stock checks) leave no usage row, so they are not
 *  misclassified.
 */
export async function getDuplicateUsageMessage(
  error: unknown,
  ctx: { userId: string; discountCodeId: string | null | undefined; prisma: PrismaClient }
): Promise<string | null> {
  if (!ctx.discountCodeId) return null;

  if (isDuplicateUsageError(error)) {
    return "شما قبلاً از این کد تخفیف استفاده کرده‌اید.";
  }

  try {
    const existing = await ctx.prisma.discountCodeUsage.findUnique({
      where: { userId_discountCodeId: { userId: ctx.userId, discountCodeId: ctx.discountCodeId } },
    });
    if (existing) {
      return "شما قبلاً از این کد تخفیف استفاده کرده‌اید.";
    }
  } catch {
    // If the re-check itself fails, fall through to the generic handler.
  }

  return null;
}
