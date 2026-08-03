"use client";

import React, { useState, useEffect, Suspense } from "react";
import { signIn, useSession } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Phone,
  Lock,
  ArrowLeft,
  AlertCircle,
  CheckCircle2,
  ShieldCheck,
} from "lucide-react";
import { getSafeCallbackPath } from "@/lib/authRedirect";

interface OtpResponse {
  success?: boolean;
  /** Present only in non-production builds (dev/test aid). */
  devOtp?: string;
  retryAfter?: number;
  error?: string;
}

/** Development-only OTP preview. In a production build this is always false,
 *  so the preview never renders for real customers. */
const IS_DEV = process.env.NODE_ENV !== "production";

function LoginInner() {
  const { data: session } = useSession();
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = getSafeCallbackPath(searchParams.get("callbackUrl"));

  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [step, setStep] = useState(1); // 1: input phone, 2: input otp
  const [timer, setTimer] = useState(0);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [infoMessage, setInfoMessage] = useState("");
  // Dev-only: holds the OTP echoed by the server in non-production builds, so
  // testers can complete login without a real SMS provider.
  const [devOtp, setDevOtp] = useState("");

  // Redirect if already logged in
  useEffect(() => {
    if (session) {
      router.replace(callbackUrl);
    }
  }, [session, router, callbackUrl]);

  // Timer countdown
  useEffect(() => {
    if (timer <= 0) return;

    const interval = setInterval(() => {
      setTimer((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [timer]);

  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");
    setInfoMessage("");

    // Iranian phone regex
    const phoneRegex = /^09\d{9}$/;
    if (!phoneRegex.test(phone)) {
      setErrorMessage(
        "لطفاً یک شماره موبایل معتبر ۱۱ رقمی (مثلاً ۰۹۱۲۳۴۵۶۷۸۹) وارد کنید.",
      );
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/auth/request-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone }),
      });

      const data = (await res.json().catch(() => ({}))) as OtpResponse;

      if (res.ok && data.success) {
        setStep(2);
        setTimer(120);
        setInfoMessage(`کد تایید با موفقیت به شماره ${phone} ارسال گردید.`);
        // Only populated in non-production; ignored otherwise.
        setDevOtp(data.devOtp ?? "");
      } else if (res.status === 429) {
        // Rate limit (per-phone cooldown / per-IP / per-window limits)
        const secs = data.retryAfter ?? 60;
        setErrorMessage(
          data.error ||
            `تعداد درخواست‌های کد تایید بیش از حد مجاز است. لطفاً ${secs} ثانیه صبر کنید.`,
        );
      } else {
        // 400 validation / 500 server error
        setErrorMessage(
          data.error || "خطا در ارسال کد تایید. مجدداً تلاش کنید.",
        );
      }
    } catch {
      setErrorMessage("خطایی در ارتباط با سرور رخ داد. مجدداً تلاش کنید.");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");
    setLoading(true);

    if (otp.length !== 6) {
      setErrorMessage("کد تایید باید ۶ رقمی باشد.");
      setLoading(false);
      return;
    }

    try {
      const res = await signIn("credentials", {
        phone,
        otp,
        redirect: false,
      });

      if (res?.error) {
        setErrorMessage(
          "کد تایید وارد شده اشتباه یا منقضی شده است. لطفاً مجدداً تلاش کنید.",
        );
        setLoading(false);
      } else {
        // Success: Redirect
        router.replace(callbackUrl);
      }
    } catch {
      setErrorMessage("خطایی در تایید کد به وجود آمد. مجدداً تلاش کنید.");
      setLoading(false);
    }
  };

  return (
    <div
      dir="rtl"
      className="relative flex min-h-[calc(100vh-var(--header-mobile,3.5rem))] items-center justify-center overflow-hidden bg-[#FAF8F6] px-4 py-12 md:py-16"
    >
      {/* Soft decorative backdrop */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute -top-28 right-[-4rem] size-80 rounded-full bg-[#D9A8A0]/15 blur-3xl" />
        <div className="absolute -bottom-28 left-[-4rem] size-80 rounded-full bg-[#1A1A1A]/[0.05] blur-3xl" />
      </div>

      <div className="relative w-full max-w-md">
        <div className="border border-[#ECE7E3] bg-white p-7 shadow-xl shadow-rose-300/30 sharp-corners sm:p-10">
          {/* Top accent bar */}
          <span
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-1 bg-gradient-to-l from-[#D9A8A0] via-[#EBD2CD] to-[#D9A8A0]"
          />

          <div className="space-y-7">
            {/* Brand Header */}
            <div className="text-center">
              <div className="mx-auto mb-5 flex size-14 items-center justify-center border border-[#ECE7E3] bg-[#FAF8F6] sharp-corners shadow-sm">
                <span className="font-serif text-xl font-bold text-[#B97970]">
                  L
                </span>
              </div>
              <span className="block font-serif text-2xl font-bold uppercase tracking-[0.18em] text-[#1A1A1A]">
                Lebaszirzanane
              </span>
              <span className="mt-2 flex items-center justify-center gap-1.5 text-[9px] font-semibold uppercase tracking-[0.35em] text-[#D9A8A0]">
                <ShieldCheck size={12} aria-hidden="true" />
                ورود امن
              </span>
              <h2 className="mt-7 text-base font-bold text-[#1A1A1A]">
                {step === 1 ? "ورود با شماره موبایل" : "تایید کد امنیتی"}
              </h2>
              <p className="mt-2 text-xs font-light leading-6 text-[#6F6F6F]">
                {step === 1
                  ? "شماره همراه خود را وارد کنید تا کد تایید برای شما ارسال شود."
                  : `کد تایید ارسال‌شده به ${phone} را وارد کنید.`}
              </p>
            </div>

            {/* Error Notification */}
            {errorMessage && (
              <div
                role="alert"
                className="flex items-start gap-2 border border-red-200 bg-red-50 p-3.5 text-xs leading-relaxed text-red-700 sharp-corners"
              >
                <AlertCircle size={16} className="mt-0.5 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            {/* Info Notification */}
            {infoMessage && (
              <div
                role="status"
                className="flex items-start gap-2 border border-[#D9A8A0]/40 bg-[#FAF8F6] p-3.5 text-xs leading-relaxed text-[#1A1A1A] sharp-corners"
              >
                <CheckCircle2
                  size={16}
                  className="mt-0.5 shrink-0 text-[#D9A8A0]"
                />
                <span>{infoMessage}</span>
              </div>
            )}

            {/* Development-only OTP preview (never rendered in production). */}
            {IS_DEV && devOtp && (
              <div className="border border-dashed border-[#D9A8A0]/50 bg-[#FAF8F6] p-3 text-center">
                <p className="text-[9px] font-semibold uppercase tracking-widest text-[#B97970]">
                  dev otp
                </p>
                <p className="mt-1 font-mono text-lg font-bold tracking-[0.4em] text-[#1A1A1A]">
                  {devOtp}
                </p>
              </div>
            )}

            {/* Step 1: Input Phone */}
            {step === 1 && (
              <form onSubmit={handleRequestOtp} className="space-y-4">
                <div className="space-y-1.5">
                  <label
                    htmlFor="login-phone"
                    className="block text-xs font-semibold text-[#1A1A1A]"
                  >
                    شماره تلفن همراه
                  </label>

                  <div className="flex h-12 items-stretch border border-[#ECE7E3]  px-3 transition-colors duration-150 focus-within:border-0! focus-within:shadow-md! focus-within:shadow-stone-300 focus-within:bg-rose-50">
                    <span className="flex select-none items-center border-l border-[#ECE7E3] pl-3 pr-1 font-mono text-xs text-[#6F6F6F]">
                      IR
                    </span>

                    <input
                      id="login-phone"
                      type="text"
                      inputMode="numeric"
                      autoComplete="tel"
                      maxLength={11}
                      placeholder="مثال: ۰۹۱۲۳۴۵۶۷۸۹"
                      value={phone}
                      onChange={(e) =>
                        setPhone(e.target.value.replace(/[^0-9]/g, ""))
                      }
                      className="h-full w-full  border-0 bg-transparent py-4 px-3 text-right font-mono tracking-wider text-[#1A1A1A] rounded-sm focus-visible:outline-none! focus:outline-none! focus:ring-0! focus-visible:ring-0! focus-visible:border-0!"
                      disabled={loading}
                    />

                    <span className="flex items-center pr-2 text-gray-400">
                      <Phone size={16} aria-hidden="true" />
                    </span>
                  </div>
                </div>
                <div>
                  <button
                    type="submit"
                    disabled={loading || !phone}
                    className="flex w-full items-center justify-center gap-2 bg-[#1A1A1A] py-3.5 text-xs font-semibold text-white sharp-corners shadow-sm transition-all duration-200 hover:bg-[#D9A8A0] hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D9A8A0] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-gray-300 disabled:shadow-none"
                  >
                    {loading ? "در حال ارسال کد..." : "دریافت کد تایید"}
                    <ArrowLeft
                      size={14}
                      className="rotate-180"
                      aria-hidden="true"
                    />
                  </button>
                </div>
              </form>
            )}

            {/* Step 2: Input OTP */}
            {step === 2 && (
              <form onSubmit={handleVerifyOtp} className="space-y-4">
                <div className="space-y-1.5">
                  <label
                    htmlFor="login-otp"
                    className="block text-xs font-semibold text-[#1A1A1A]"
                  >
                    کد تایید ۶ رقمی
                  </label>
                  <div className="flex h-12 items-stretch border border-[#ECE7E3] bg-rose-50 px-3 transition-colors duration-150 focus-within:border-none! focus-within:shadow-md! focus-within:shadow-stone-300">
                    <input
                      id="login-otp"
                      type="text"
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      maxLength={6}
                      placeholder="کد تایید"
                      value={otp}
                      onChange={(e) =>
                        setOtp(e.target.value.replace(/[^0-9]/g, ""))
                      }
                      className="h-full w-full border-0 bg-transparent p-2 px-3 text-right font-mono tracking-wider text-[#1A1A1A] outline-none focus:ring-0! focus:outline-none! focus-visible:outline-none! focus:border-0! focus-visible:ring-0! focus-visible:border-0!"
                      disabled={loading}
                    />
                    <span className="flex items-center pr-2 text-gray-400">
                      <Lock size={16} aria-hidden="true" />
                    </span>
                  </div>
                </div>

                <div>
                  <button
                    type="submit"
                    disabled={loading || otp.length !== 6}
                    className="flex w-full items-center justify-center gap-2 bg-[#1A1A1A] py-3.5 text-xs font-semibold text-white sharp-corners shadow-sm transition-all duration-200 hover:bg-[#D9A8A0] hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D9A8A0] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-gray-300 disabled:shadow-none"
                  >
                    {loading ? "در حال تایید..." : "تایید و ورود"}
                  </button>
                </div>

                <div className="flex items-center justify-between pt-1 text-[11px] text-[#6F6F6F]">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="font-light text-gray-500 transition-colors duration-200 hover:text-[#1A1A1A] disabled:cursor-not-allowed disabled:opacity-50"
                    disabled={loading}
                  >
                    ویرایش شماره موبایل
                  </button>

                  {timer > 0 ? (
                    <span className="font-light">
                      ارسال مجدد کد پس از:{" "}
                      <strong className="font-mono font-semibold text-[#1A1A1A]">
                        {timer} ثانیه
                      </strong>
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={handleRequestOtp}
                      className="font-semibold text-[#B97970] transition-colors duration-200 hover:text-[#1A1A1A] hover:underline disabled:cursor-not-allowed disabled:opacity-50"
                      disabled={loading}
                    >
                      ارسال مجدد کد تایید
                    </button>
                  )}
                </div>
              </form>
            )}

            {/* Trust footer */}
            <div className="flex items-center justify-center gap-1.5 border-t border-[#ECE7E3]/70 pt-4 text-[10px] font-light text-[#6F6F6F]">
              <ShieldCheck
                size={12}
                className="text-[#D9A8A0]"
                aria-hidden="true"
              />
              <span>
                ورود شما امن و محرمانه است؛ اطلاعات شما نزد ما محفوظ می‌ماند.
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-md px-4 py-24 text-center">
          <p className="text-xs font-light text-[#6F6F6F]">
            در حال بارگذاری فرم ورود...
          </p>
        </div>
      }
    >
      <LoginInner />
    </Suspense>
  );
}
