"use client";

import { Lock } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useAccount } from "../AccountContext";

/** Edit-profile tab: update display name form. */
export default function ProfileSection() {
  const { user, profileName, setProfileName, handleUpdateProfile, loading } = useAccount();
  const isDirty = profileName.trim() !== (user.name || "").trim();

  return (
    <div className="max-w-xl space-y-4 min-[1025px]:space-y-5">
      <h2 className="border-b border-[#ECE7E3] pb-2.5 text-sm font-bold text-[#1A1A1A] min-[1025px]:pb-3">
        ویرایش اطلاعات پروفایل کاربری
      </h2>

      <form onSubmit={handleUpdateProfile} className="space-y-4">
        <label className="block space-y-1">
          <span className="flex items-center gap-1.5 text-xs font-semibold text-[#1A1A1A]">
            <Lock size={12} aria-hidden="true" className="text-gray-400" />
            شماره تلفن همراه (غیرقابل ویرایش)
          </span>
          <Input
            type="text"
            disabled
            readOnly
            value={user.phone}
            className="font-mono" />
          <span className="block text-[10px] font-light text-gray-400">
            شماره موبایل، شناسه ورود شماست و تنها از طریق پشتیبانی قابل تغییر است.
          </span>
        </label>

        <label className="block space-y-1">
          <span className="text-xs font-semibold text-[#1A1A1A]">نام و نام خانوادگی خریدار</span>
          <Input
            type="text"
            required
            maxLength={80}
            placeholder="نام کامل خود را بنویسید"
            value={profileName}
            onChange={(e) => setProfileName(e.target.value)} />
        </label>

        <div className="pt-2">
          <button
            type="submit"
            disabled={loading || !profileName.trim() || !isDirty}
            className="sharp-corners inline-flex min-h-11 items-center justify-center bg-[#1A1A1A] px-8 text-xs font-semibold text-white transition-colors hover:bg-[#D9A8A0] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? "در حال ذخیره‌سازی..." : "بروزرسانی مشخصات کاربری"}
          </button>
          {!isDirty && profileName.trim() && (
            <p className="mt-2 text-[10px] text-gray-400">تغییری برای ذخیره وجود ندارد.</p>
          )}
        </div>
      </form>
    </div>
  );
}
