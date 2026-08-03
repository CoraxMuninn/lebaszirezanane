import { NextResponse } from "next/server";
import crypto from "crypto";
import { prisma } from "@/lib/prisma";
import { checkOtpRequest, getIp } from "@/lib/authGuard";
import { sendOtpSms } from "@/lib/sms";

/**
 * OTP request endpoint.
 *
 * Generates a server-side OTP, stores its hash on the user (auto-registering
 * the phone as CUSTOMER, matching the verify flow), and enforces brute-force /
 * rate limits:
 *   - max 5 requests per phone / 10 minutes
 *   - 60s cooldown between requests for the same phone
 *   - a reasonable per-IP limit (default 50 / 10 min)
 *
 * In production the OTP would be delivered over SMS and is NEVER returned in
 * the response. In non-production the OTP is echoed back so the demo/test flow
 * works without an SMS provider (mirrors the dev-only 123456 shortcut rule).
 */
export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const rawPhone = typeof body?.phone === "string" ? body.phone : "";
    const phone = rawPhone.replace(/[^0-9]/g, "");

    if (!/^09\d{9}$/.test(phone)) {
      return NextResponse.json({ error: "شماره موبایل نامعتبر است" }, { status: 400 });
    }

    const ip = getIp(request);

    const guard = await checkOtpRequest(phone, ip);
    if (!guard.allowed) {
      return NextResponse.json(
        {
          error: "تعداد درخواست‌های کد تایید بیش از حد مجاز است. لطفاً کمی صبر کنید.",
          retryAfter: guard.retryAfterSec,
        },
        {
          status: 429,
          headers: guard.retryAfterSec
            ? { "Retry-After": String(guard.retryAfterSec) }
            : {},
        },
      );
    }

    // Generate a 6-digit OTP and store only its hash.
    const otp = String(crypto.randomInt(100000, 1000000));
    const hashed = crypto.createHash("sha256").update(otp).digest("hex");
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10-minute TTL

    // Upsert the user (auto-registration, lowest privilege) then set the OTP.
    await prisma.user.upsert({
      where: { phone },
      create: { phone, role: "CUSTOMER", name: `کاربر ${phone.slice(-4)}` },
      update: {},
    });
    await prisma.user.update({
      where: { phone },
      data: { otpHash: hashed, otpExpiresAt: expiresAt },
    });

    if (process.env.NODE_ENV !== "production") {
      return NextResponse.json({
        success: true,
        devOtp: otp,
        message: "کد تایید (تست) صادر شد.",
      });
    }

    try {
      await sendOtpSms(phone, otp);
    } catch {
      await prisma.user.update({
        where: { phone },
        data: { otpHash: null, otpExpiresAt: null },
      });
      return NextResponse.json(
        { error: "سرویس پیامک در دسترس نیست. لطفاً بعداً تلاش کنید." },
        { status: 503 },
      );
    }
    return NextResponse.json({ success: true, message: "کد تایید ارسال شد." });
  } catch (error) {
    console.error("request-otp error:", error);
    return NextResponse.json({ error: "خطا در ارسال کد تایید" }, { status: 500 });
  }
}
