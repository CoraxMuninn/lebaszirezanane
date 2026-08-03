"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { AlertCircle, RotateCcw, Home } from "lucide-react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log the error to an analytics or error tracking service
    console.error("Global Error Bound triggered:", error);
  }, [error]);

  return (
    <div className="min-h-[70vh] flex items-center justify-center p-4 bg-[#FAF8F6]" dir="rtl">
      <div className="max-w-md w-full bg-white border border-[#ECE7E3] p-8 sharp-corners shadow-xl text-center space-y-6">
        <div className="w-16 h-16 bg-red-50 text-red-600 border border-red-100 flex items-center justify-center sharp-corners mx-auto">
          <AlertCircle size={32} />
        </div>

        <div className="space-y-2 text-right">
          <h1 className="text-xl font-light text-[#1A1A1A] font-serif border-b border-[#ECE7E3] pb-2 text-center">
            بروز خطا در بارگذاری سیستم
          </h1>
          <p className="text-xs text-[#6F6F6F] leading-relaxed font-light text-justify">
            متاسفانه در بارگذاری درخواست شما خطایی رخ داده است. این مشکل می‌تواند موقت یا ناشی از تداخل ارتباط اینترنتی شما باشد.
          </p>
        </div>

        <div className="flex gap-4">
          <button
            onClick={() => reset()}
            className="flex-1 bg-[#1A1A1A] text-white py-3 px-4 text-xs font-semibold hover:bg-[#D9A8A0] transition-colors sharp-corners flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <RotateCcw size={14} />
            تلاش مجدد بارگذاری
          </button>
          
          <Link
            href="/"
            className="flex-1 border border-[#ECE7E3] text-[#1A1A1A] hover:bg-[#FAF8F6] py-3 px-4 text-xs font-semibold sharp-corners flex items-center justify-center gap-1.5"
          >
            <Home size={14} />
            بازگشت به خانه
          </Link>
        </div>
      </div>
    </div>
  );
}
