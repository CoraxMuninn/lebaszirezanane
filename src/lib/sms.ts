import "server-only";

export async function sendOtpSms(phone: string, otp: string): Promise<void> {
  if (process.env.NODE_ENV !== "production") return;
  const endpoint = process.env.SMS_API_URL;
  const token = process.env.SMS_API_TOKEN;
  if (!endpoint || !token) {
    throw new Error("SMS_PROVIDER_NOT_CONFIGURED");
  }
  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ receptor: phone, token: otp, template: process.env.SMS_OTP_TEMPLATE ?? "login" }),
    cache: "no-store",
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) throw new Error("SMS_PROVIDER_FAILED");
}
