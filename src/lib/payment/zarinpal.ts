/**
 * Payment gateway abstraction (ZarinPal).
 *
 * PRODUCTION MODE — when `ZARINPAL_MERCHANT_ID` is set, verification calls the
 * real ZarinPal v4 REST `payment/verify.json` endpoint server-side with the
 * DATABASE amount + the callback `authority`. Only the gateway's answer
 * decides whether an order is marked Paid.
 *
 * MOCK MODE (local/dev, no merchant id) — the in-app simulator at
 * `/checkout/pay` reports its outcome to `POST /api/payment/gateway`, which
 * records the result SERVER-SIDE on the order row (`paymentStatus:
 * "GatewayApproved" | "GatewayRejected"`). Verification then trusts only that
 * server-side record — never a client-supplied `status` flag — so the mock
 * exercises exactly the same trust boundaries as the real gateway.
 */

export interface GatewayVerifyInput {
  authority: string;
  /** Authoritative order amount from the database, in Toman. */
  amountToman: number;
  /** Mock mode: server-recorded gateway outcome for this order. */
  gatewayApproved: boolean;
  /** Mock mode: server-generated reference id recorded at approval time. */
  storedRefId?: string | null;
}

export interface GatewayVerifyResult {
  ok: boolean;
  refId?: string;
  /** True when the gateway reports this authority was already verified before. */
  alreadyVerified?: boolean;
  error?: string;
}

const MERCHANT_ID = process.env.ZARINPAL_MERCHANT_ID;

/** True when running against the built-in simulator instead of real ZarinPal. */
export const isMockGateway = !MERCHANT_ID;

/** Server-side payment verification. Never trusts client-provided state. */
export async function verifyWithGateway(
  input: GatewayVerifyInput,
): Promise<GatewayVerifyResult> {
  if (!isMockGateway) {
    try {
      const res = await fetch(
        "https://payment.zarinpal.com/pg/v4/payment/verify.json",
        {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({
            merchant_id: MERCHANT_ID,
            // ZarinPal v4 expects the amount in Rial (Toman × 10).
            amount: input.amountToman * 10,
            authority: input.authority,
          }),
          cache: "no-store",
        },
      );
      const data = (await res.json()) as {
        data?: { code?: number; ref_id?: number };
        errors?: unknown;
      };
      const code = data?.data?.code;
      if (code === 100) {
        return { ok: true, refId: String(data.data?.ref_id ?? "") };
      }
      if (code === 101) {
        // Already verified previously — treat as success but flag it so the
        // caller can stay idempotent.
        return {
          ok: true,
          alreadyVerified: true,
          refId: String(data.data?.ref_id ?? ""),
        };
      }
      return { ok: false, error: `تراکنش توسط درگاه تایید نشد (کد ${code ?? "نامشخص"})` };
    } catch {
      return { ok: false, error: "خطا در ارتباط با سرور درگاه پرداخت" };
    }
  }

  // ---- Mock mode: only the server-side recorded outcome counts. ----
  if (input.gatewayApproved) {
    return { ok: true, refId: input.storedRefId ?? undefined };
  }
  return { ok: false, error: "تراکنش بانکی ناموفق بود یا توسط کاربر لغو گردید." };
}

/** Server-generated gateway reference id (mock mode). */
export function generateMockRefId(): string {
  return `REF_${Math.floor(10000000 + Math.random() * 90000000)}`;
}
