"use client";

import { ChevronLeft, Heart, MapPin, ShoppingBag } from "lucide-react";
import { useAccount } from "../AccountContext";
import AccountCard from "./shared/AccountCard";
import { formatToman, formatCount } from "@/lib/formatPrice";
import { formatIranDate } from "@/lib/formatDate";
import type { AccountTabId } from "../accountTabs";

/** Dashboard tab: activity stat cards + account information panel. */
export default function DashboardSection() {
  const { orders, addresses, wishlistProducts, user, setActiveTab } = useAccount();

  // The stat tiles are now shortcuts: tapping "۳ سفارش" opens the orders tab
  // instead of being a dead number the customer has to re-find in the rail.
  const stats: Array<{
    id: AccountTabId;
    label: string;
    value: number;
    icon: typeof ShoppingBag;
  }> = [
    { id: "orders", label: "سفارش‌های ثبت شده", value: orders.length, icon: ShoppingBag },
    { id: "addresses", label: "آدرس‌های ثبت شده", value: addresses.length, icon: MapPin },
    { id: "wishlist", label: "لیست علاقه‌مندی‌ها", value: wishlistProducts.length, icon: Heart },
  ];

  const lastOrder = orders[0];

  return (
    <div className="space-y-4 min-[1025px]:space-y-6">
      <div className="grid grid-cols-3 gap-2 min-[1025px]:gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <button
              key={stat.id}
              type="button"
              onClick={() => setActiveTab(stat.id)}
              className="sharp-corners group flex min-h-[4.5rem] flex-col items-center justify-center gap-1 border border-[#ECE7E3] bg-[#FAF8F6] p-2.5 text-center transition-colors hover:border-[#D9A8A0] hover:bg-white min-[1025px]:min-h-24 min-[1025px]:p-5"
            >
              <span className="flex flex-wrap items-center justify-center gap-1 min-[1025px]:gap-1.5 text-[10px] text-[#6F6F6F] min-[1025px]:text-xs">
                <Icon size={13} aria-hidden="true" className="text-[#B97970]" />
                {stat.label}
              </span>
              <strong className="font-serif text-xl text-[#1A1A1A] min-[1025px]:text-2xl">{formatCount(stat.value)}</strong>
              <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-[#B97970] opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                مشاهده
                <ChevronLeft size={11} aria-hidden="true" />
              </span>
            </button>
          );
        })}
      </div>

      {lastOrder && (
        <AccountCard className="space-y-2.5 border border-[#ECE7E3] bg-white p-4 min-[1025px]:space-y-3 min-[1025px]:p-5">
          <h3 className="border-b border-[#ECE7E3] pb-2 text-sm font-bold text-[#1A1A1A]">آخرین سفارش شما</h3>
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="space-y-1">
              <span className="text-[#6F6F6F]">شماره سفارش:</span>{" "}
              <strong className="font-mono text-[#1A1A1A]">{lastOrder.id.slice(0, 8).toUpperCase()}</strong>
              <p className="text-[11px] text-gray-400">
                {formatIranDate(lastOrder.createdAt)} ·{" "}
                {formatToman(lastOrder.totalAmount)} تومان
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab("orders")}
              className="sharp-corners inline-flex min-h-11 items-center gap-1 border border-[#ECE7E3] px-4 text-xs font-semibold transition-colors hover:border-[#D9A8A0] hover:text-[#B97970]"
            >
              پیگیری سفارش
              <ChevronLeft size={13} aria-hidden="true" />
            </button>
          </div>
        </AccountCard>
      )}

      <AccountCard className="space-y-3 border border-[#ECE7E3] bg-white p-4 min-[1025px]:space-y-4 min-[1025px]:p-6">
        <h3 className="border-b border-[#ECE7E3] pb-2 text-sm font-bold text-[#1A1A1A]">اطلاعات حساب من</h3>
        <dl className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-2 min-[1025px]:gap-4">
          <div className="space-y-1">
            <dt className="text-[#6F6F6F]">نام و نام خانوادگی:</dt>
            <dd className="mt-0.5 block font-semibold text-[#1A1A1A]">{user.name || "نامشخص"}</dd>
          </div>
          <div className="space-y-1">
            <dt className="text-[#6F6F6F]">شماره تلفن همراه:</dt>
            <dd className="mt-0.5 block font-mono font-semibold text-[#1A1A1A]">{user.phone}</dd>
          </div>
          <div className="space-y-1">
            <dt className="text-[#6F6F6F]">تاریخ عضویت در کلوپ:</dt>
            <dd className="mt-0.5 block font-semibold text-[#1A1A1A]">
              {formatIranDate(user.createdAt)}
            </dd>
          </div>
          <div className="space-y-1">
            <dt className="text-[#6F6F6F]">سطح دسترسی کاربری:</dt>
            <dd className="mt-0.5 block font-semibold text-[#D9A8A0]">
              {user.role === "OWNER" ? "مالک سامانه" : user.role === "ADMIN" ? "مدیر کل سامانه" : "عضو رسمی طلایی"}
            </dd>
          </div>
        </dl>
        <button
          type="button"
          onClick={() => setActiveTab("edit-profile")}
          className="text-xs font-semibold text-[#B97970] transition-colors hover:underline"
        >
          ویرایش اطلاعات پروفایل
        </button>
      </AccountCard>
    </div>
  );
}
