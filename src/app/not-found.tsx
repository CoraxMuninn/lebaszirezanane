import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Home } from "lucide-react";

export const metadata: Metadata = {
  title: "404 - صفحه یافت نشد | Lebaszirzanane",
  robots: {
    index: false,
    follow: false,
  },
};

export default function NotFound() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center p-4 bg-[#FAF8F6]" dir="rtl">
      <div className="max-w-md w-full bg-white border border-[#ECE7E3] p-8 sharp-corners shadow-xl text-center space-y-6">
        <div className="w-16 h-16 bg-[#FAF8F6] text-[#D9A8A0] border border-[#ECE7E3] flex items-center justify-center sharp-corners mx-auto font-serif text-2xl font-bold">
          404
        </div>

        <div className="space-y-2 text-right">
          <h1 className="text-xl font-light text-[#1A1A1A] font-serif border-b border-[#ECE7E3] pb-2 text-center">
            صفحه مورد نظر یافت نشد
          </h1>
          <p className="text-xs text-[#6F6F6F] leading-relaxed font-light text-justify">
            متاسفانه آدرسی که وارد کرده‌اید وجود ندارد، تغییر نام یافته یا از آرشیو کلوپ لباس زیر حذف گردیده است. می‌توانید از بخش جستجوی هوشمند بالای سایت یا لینک‌های زیر استفاده کنید.
          </p>
        </div>

        <div className="flex gap-4">
          <Link
            href="/"
            className="flex-grow bg-[#1A1A1A] text-white py-3 px-4 text-xs font-semibold hover:bg-[#D9A8A0] transition-colors sharp-corners flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Home size={14} />
            صفحه اصلی فروشگاه
          </Link>
          <Link
            href="/shop"
            className="flex-grow border border-[#ECE7E3] text-[#1A1A1A] hover:bg-[#FAF8F6] py-3 px-4 text-xs font-semibold sharp-corners flex items-center justify-center gap-1.5 cursor-pointer"
          >
            کتابخانه محصولات
            <ArrowLeft size={14} className="rotate-180" />
          </Link>
        </div>
      </div>
    </div>
  );
}
