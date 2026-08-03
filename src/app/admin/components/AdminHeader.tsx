"use client";

import Link from "next/link";
import { ExternalLink, ShieldCheck } from "lucide-react";
import { ROLE_LABELS } from "@/lib/rbac";
import { useAdmin } from "../AdminContext";

/** Top header panel of the admin dashboard. */
export default function AdminHeader() {
  const { currentRole } = useAdmin();
  const roleLabel = ROLE_LABELS[currentRole as keyof typeof ROLE_LABELS] ?? currentRole;

  return (
    <header className="sharp-corners flex flex-col items-start justify-between gap-4 border border-[#ECE7E3] bg-white p-5 sm:p-6 md:flex-row md:items-center">
      <div className="min-w-0">
        <h1 className="font-serif text-xl font-light uppercase tracking-widest text-[#1A1A1A] sm:text-2xl">
          پنل مدیریت سامانه
        </h1>
        <p className="mt-1 text-[11px] font-light text-[#6F6F6F]">
          کنترل مقتدرانه بر روی محصولات، مقالات مجله، فاکتورهای محرمانه و کلوپ کاربران.
        </p>
      </div>

      <div className="flex w-full flex-wrap items-center gap-2 md:w-auto">
        <span
          className="inline-flex min-h-9 items-center gap-1.5 border border-[#ECE7E3] bg-[#FAF8F6] px-3 text-[10px] font-semibold text-[#B97970]"
          title={`سطح دسترسی شما: ${roleLabel}`}
        >
          <ShieldCheck size={13} aria-hidden="true" />
          سطح دسترسی: {roleLabel}
        </span>
        <Link
          href="/"
          className="sharp-corners inline-flex min-h-11 items-center gap-1.5 border border-[#ECE7E3] bg-white px-4 text-xs text-[#1A1A1A] transition-colors hover:border-[#D9A8A0] hover:bg-[#FAF8F6] hover:text-[#B97970]"
        >
          <ExternalLink size={13} aria-hidden="true" />
          مشاهده سایت اصلی
        </Link>
      </div>
    </header>
  );
}
