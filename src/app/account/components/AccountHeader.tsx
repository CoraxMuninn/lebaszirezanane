"use client";

import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { useAccount } from "../AccountContext";

/** Page header: dashboard title + personalized welcome line. */
export default function AccountHeader() {
  const { user } = useAccount();

  return (
    <header className="flex flex-col gap-2.5 border-b border-[#ECE7E3] pb-4 sm:flex-row sm:items-end sm:justify-between min-[1025px]:gap-3 min-[1025px]:pb-5">
      <div className="min-w-0">
        <h1 className="font-serif text-lg font-light text-[#1A1A1A] sm:text-xl lg:text-2xl">داشبورد حساب کاربری</h1>
        <p className="mt-1 text-[11px] font-light text-[#6F6F6F] sm:text-xs min-[1025px]:mt-1.5">
          به کلوپ مشتریان لباس زیر زنانه خوش آمدید، {user.name || "خریدار عزیز"}.
        </p>
      </div>
      <Link
        href="/shop"
        className="sharp-corners inline-flex min-h-10 shrink-0 items-center justify-center gap-1.5 border border-[#ECE7E3] bg-white px-4 text-xs font-semibold text-[#1A1A1A] transition-colors hover:border-[#D9A8A0] hover:text-[#B97970] min-[1025px]:min-h-11"
      >
        <ShoppingBag size={14} aria-hidden="true" />
        ادامه خرید
      </Link>
    </header>
  );
}
