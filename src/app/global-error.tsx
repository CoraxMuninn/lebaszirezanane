"use client";

import React from "react";

export default function RootGlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  console.error("Global error:", error);
  return (
    <html lang="fa" dir="rtl">
      <body className="min-h-screen bg-[#FAF8F6] flex items-center justify-center font-sans p-4">
        <div className="max-w-md w-full bg-white border border-[#ECE7E3] p-8 text-center space-y-6">
          <h1 className="text-xl font-bold text-[#1A1A1A]">خطای بحرانی در هسته سیستم</h1>
          <p className="text-xs text-[#6F6F6F] leading-relaxed">
            یک اختلال اساسی در فرآیند رندر سمت سرور پلتفرم رخ داده است. لطفاً کش مرورگر خود را پاک کرده و مجدداً تلاش نمایید.
          </p>
          <button
            onClick={() => reset()}
            className="w-full bg-[#1A1A1A] text-white py-3 px-4 text-xs font-semibold hover:bg-[#D9A8A0] transition-colors"
          >
            تلاش مجدد
          </button>
        </div>
      </body>
    </html>
  );
}
