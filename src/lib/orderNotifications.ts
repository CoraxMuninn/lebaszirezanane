import "server-only";

import { recordServerEvent } from "@/lib/observability";

/**
 * Customer-facing order notifications.
 *
 * Reuses the existing SMS provider configuration (`SMS_API_URL` /
 * `SMS_API_TOKEN`) that `lib/sms.ts` already uses for OTP delivery — this is
 * not a second notification system, just a second message type on the same
 * transport.
 *
 * Design rules:
 *  - **Never throws.** Notification is a side effect of an order status
 *    change; a provider outage must not roll back or fail the status update
 *    the admin just performed. Failures are logged and reported back so the UI
 *    can tell the operator the code was saved but the SMS did not go out.
 *  - **Best-effort in non-production.** Mirrors `sendOtpSms()`: outside
 *    production the message is logged instead of sent, so local/staging work
 *    does not require a live SMS account.
 */

export type NotificationResult =
  | { sent: true }
  | { sent: false; reason: "not_configured" | "provider_failed" | "skipped_non_production" };

/**
 * Builds the shipped-order message body.
 * Exported so it can be unit-tested and reused (e.g. future email channel)
 * without duplicating the copy.
 */
export function buildShippedMessage(trackingCode: string): string {
  return [
    "سفارش شما ارسال شد.",
    "کد رهگیری مرسوله:",
    trackingCode,
    "",
    "با استفاده از این کد می‌توانید وضعیت مرسوله خود را پیگیری کنید.",
  ].join("\n");
}

/** Low-level send. Uses the same provider contract as the OTP sender. */
async function sendSms(phone: string, message: string): Promise<NotificationResult> {
  if (process.env.NODE_ENV !== "production") {
    // Local/staging: log rather than hit a live provider.
    recordServerEvent("info", "notification.sms_skipped_non_production", {
      phone,
      preview: message.replace(/\n/g, " | ").slice(0, 120),
    });
    return { sent: false, reason: "skipped_non_production" };
  }

  const endpoint = process.env.SMS_API_URL;
  const token = process.env.SMS_API_TOKEN;
  if (!endpoint || !token) {
    recordServerEvent("warn", "notification.sms_not_configured", { phone });
    return { sent: false, reason: "not_configured" };
  }

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ receptor: phone, message }),
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    });
    if (!response.ok) throw new Error(`SMS_PROVIDER_FAILED_${response.status}`);
    return { sent: true };
  } catch (error) {
    recordServerEvent("error", "notification.sms_failed", { phone }, error);
    return { sent: false, reason: "provider_failed" };
  }
}

/**
 * Notifies a customer that their order shipped, including the tracking code.
 *
 * Returns `false` (without sending) when there is no tracking code or no phone
 * number, so the caller can surface "saved, but not notified" instead of
 * silently pretending the customer was told.
 */
export async function notifyOrderShipped(input: {
  orderId: string;
  phone: string | null | undefined;
  trackingCode: string | null | undefined;
}): Promise<NotificationResult | { sent: false; reason: "missing_tracking_code" | "missing_phone" }> {
  const trackingCode = input.trackingCode?.trim();
  if (!trackingCode) {
    recordServerEvent("warn", "notification.shipped_missing_tracking", { orderId: input.orderId });
    return { sent: false, reason: "missing_tracking_code" };
  }

  const phone = input.phone?.trim();
  if (!phone) {
    recordServerEvent("warn", "notification.shipped_missing_phone", { orderId: input.orderId });
    return { sent: false, reason: "missing_phone" };
  }

  const result = await sendSms(phone, buildShippedMessage(trackingCode));
  if (result.sent) {
    recordServerEvent("info", "notification.shipped_sent", { orderId: input.orderId });
  }
  return result;
}
