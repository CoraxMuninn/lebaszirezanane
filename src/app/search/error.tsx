"use client";

import React from "react";
import Link from "next/link";
import { CloudOff } from "lucide-react";

interface SearchErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

/** Route-level error boundary for the full search results page. */
export default function SearchError({ reset }: SearchErrorProps) {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24 text-right" dir="rtl">
      <div
        className="mx-auto max-w-md border border-red-200 bg-red-50 px-6 py-12 text-center sharp-corners"
        role="alert"
      >
        <CloudOff size={40} className="mx-auto mb-4 text-red-300" />
        <h1 className="text-sm font-semibold text-red-700">جست‌وجو در حال حاضر در دسترس نیست</h1>
        <p className="mt-2 text-xs leading-relaxed text-red-400">
          مشکلی در دریافت نتایج پیش آمد. لطفاً دوباره تلاش کنید یا کمی بعد سر بزنید.
        </p>
        <div className="mt-6 flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={reset}
            className="bg-[#1A1A1A] px-5 py-2.5 text-[10px] font-semibold text-white sharp-corners transition-colors hover:bg-[#B97970]"
          >
            تلاش دوباره
          </button>
          <Link
            href="/shop"
            className="border border-red-200 bg-white px-5 py-2.5 text-[10px] font-semibold text-red-700 sharp-corners transition-colors hover:bg-red-100/60"
          >
            بازگشت به فروشگاه
          </Link>
        </div>
      </div>
    </div>
  );
}
