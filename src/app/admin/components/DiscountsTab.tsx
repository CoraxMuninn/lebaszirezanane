"use client";

import React, { useMemo, useState } from "react";
import { Edit, Plus, Trash2, Search, Copy } from "lucide-react";
import { toast } from "sonner";
import { useAdmin } from "../AdminContext";
import AdminTable from "./shared/AdminTable";
import AdminEmptyState from "./shared/AdminEmptyState";
import AdminSectionHeader from "./shared/AdminSectionHeader";
import AdminModal from "./shared/AdminModal";
import { Input } from "@/components/ui/input";
import { formatToman, formatCount } from "@/lib/formatPrice";
import { formatIranDate } from "@/lib/formatDate";

/**
 * Derives the *effective* state of a coupon. The stored `isActive` flag alone
 * hides two common failure modes an operator must see at a glance: a coupon
 * that is flagged active but already expired, or one that has burnt through
 * its usage limit. Read-only presentation — no business logic is changed.
 */
function couponState(code: { isActive: boolean; expiresAt: string | Date; startsAt: string | Date; timesUsed: number; usageLimit: number }) {
  if (!code.isActive) return { label: "غیرفعال", className: "bg-gray-50 text-gray-400" };
  const now = Date.now();
  if (new Date(code.expiresAt).getTime() < now) return { label: "منقضی شده", className: "bg-red-50 text-red-700" };
  if (new Date(code.startsAt).getTime() > now) return { label: "زمان‌بندی‌شده", className: "bg-blue-50 text-blue-700" };
  if (code.usageLimit > 0 && code.timesUsed >= code.usageLimit) return { label: "سقف مصرف", className: "bg-orange-50 text-orange-700" };
  return { label: "فعال", className: "bg-green-50 text-green-700" };
}

/** TAB 6 — Discount codes list + add discount modal. */
export default function DiscountsTab() {
  const {
    discountCodes,
    handleDeleteDiscount,
    handleOpenAddDiscount,
    handleOpenEditDiscount,
    // modal
    showDiscountModal,
    setShowDiscountModal,
    discountForm,
    setDiscountForm,
    editingDiscount,
    handleSaveDiscount,
    loading,
  } = useAdmin();

  const [query, setQuery] = useState("");
  const [stateFilter, setStateFilter] = useState("");

  const visibleCodes = useMemo(() => {
    const needle = query.trim().toUpperCase();
    return discountCodes.filter((code) => {
      if (needle && !code.code.toUpperCase().includes(needle)) return false;
      if (stateFilter && couponState(code).label !== stateFilter) return false;
      return true;
    });
  }, [discountCodes, query, stateFilter]);

  const addButton = (
    <button
      type="button"
      onClick={handleOpenAddDiscount}
      className="sharp-corners flex min-h-11 items-center justify-center gap-1 bg-[#1A1A1A] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#D9A8A0]"
    >
      <Plus size={14} aria-hidden="true" />
      ایجاد کوپن جدید
    </button>
  );

  const copyCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      toast.success(`کد «${code}» کپی شد.`);
    } catch {
      toast.error("کپی کد در این مرورگر ممکن نبود.");
    }
  };

  return (
    <>
      <div className="space-y-5">
        <AdminSectionHeader
          title="کوپن‌های تخفیف و کارزارهای تبلیغاتی"
          description="وضعیت واقعی کوپن‌ها شامل انقضا و سقف مصرف نمایش داده می‌شود"
          action={addButton}
        />

        <div className="grid gap-2 border border-[#ECE7E3] bg-[#FAF8F6] p-3 sm:grid-cols-[1fr_12rem]">
          <label className="relative">
            <span className="sr-only">جست‌وجوی کد تخفیف</span>
            <Search size={14} aria-hidden="true" className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="جست‌وجوی کد کوپن"
              className="w-full border bg-white pr-9 pl-3 text-left font-mono uppercase" />
          </label>
          <select
            value={stateFilter}
            onChange={(event) => setStateFilter(event.target.value)}
            aria-label="فیلتر وضعیت کوپن"
            className="border bg-white" >
            <option value="">همه وضعیت‌ها</option>
            <option value="فعال">فعال</option>
            <option value="زمان‌بندی‌شده">زمان‌بندی‌شده</option>
            <option value="منقضی شده">منقضی شده</option>
            <option value="سقف مصرف">سقف مصرف</option>
            <option value="غیرفعال">غیرفعال</option>
          </select>
        </div>

        {discountCodes.length === 0 ? (
          <AdminEmptyState
            title="هیچ کد تخفیفی ثبت نشده است"
            description="اولین کوپن تبلیغاتی خود را بسازید تا در سبد خرید قابل استفاده شود."
            action={addButton}
          />
        ) : visibleCodes.length === 0 ? (
          <AdminEmptyState title="کوپنی مطابق فیلترها یافت نشد" description="عبارت جست‌وجو یا فیلتر وضعیت را تغییر دهید." />
        ) : (
          <AdminTable
            caption="فهرست کوپن‌های تخفیف با نوع، میزان، مصرف و وضعیت"
            minWidthClassName="min-w-[860px]"
            headers={[
              { label: "کد کوپن" },
              { label: "نوع تخفیف" },
              { label: "میزان تخفیف" },
              { label: "حداقل خرید" },
              { label: "مصرف" },
              { label: "انقضا" },
              { label: "وضعیت" },
              { label: "عملیات", className: "text-left" },
            ]}
          >
            {visibleCodes.map((code) => {
              const state = couponState(code);
              const usageRatio = code.usageLimit > 0 ? Math.min(100, (code.timesUsed / code.usageLimit) * 100) : 0;
              return (
                <tr key={code.id} className="transition-colors hover:bg-[#FAF8F6]/60">
                  <td className="p-3">
                    <div className="flex items-center gap-1.5">
                      <strong className="font-mono text-[#1A1A1A]">{code.code}</strong>
                      <button
                        type="button"
                        onClick={() => void copyCode(code.code)}
                        aria-label={`کپی کد ${code.code}`}
                        className="text-gray-300 transition-colors hover:text-[#B97970]"
                      >
                        <Copy size={12} aria-hidden="true" />
                      </button>
                    </div>
                  </td>
                  <td className="p-3">{code.type === "Percent" ? "درصدی (%)" : "ثابت (تومان)"}</td>
                  <td className="p-3 font-mono">
                    {code.type === "Percent" ? `${code.value}٪` : `${formatToman(code.value)} تومان`}
                  </td>
                  <td className="p-3 font-mono">{formatToman(code.minimumPurchaseAmount)}</td>
                  <td className="p-3">
                    <span className="font-mono">
                      {formatCount(code.timesUsed)} / {formatCount(code.usageLimit)}
                    </span>
                    <span className="mt-1 block h-1 w-16 bg-[#F1EDEA]" aria-hidden="true">
                      <span
                        className={`block h-full ${usageRatio >= 100 ? "bg-red-400" : "bg-[#D9A8A0]"}`}
                        style={{ width: `${usageRatio}%` }}
                      />
                    </span>
                  </td>
                  <td className="p-3 font-mono">{formatIranDate(code.expiresAt)}</td>
                  <td className="p-3">
                    <span className={`sharp-corners px-2 py-0.5 text-[10px] font-semibold ${state.className}`}>{state.label}</span>
                  </td>
                  <td className="p-3 text-left">
                    <div className="flex justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => handleOpenEditDiscount(code)}
                        aria-label={`ویرایش کوپن ${code.code}`}
                        className="inline-flex min-h-9 items-center gap-1 border border-transparent px-2 text-[#B97970] transition-colors hover:border-[#ECE7E3] hover:bg-white"
                      >
                        <Edit size={12} aria-hidden="true" />
                        ویرایش
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteDiscount(code.id)}
                        aria-label={`حذف کوپن ${code.code}`}
                        className="inline-flex min-h-9 items-center gap-1 border border-transparent px-2 text-red-500 transition-colors hover:border-red-100 hover:bg-red-50"
                      >
                        <Trash2 size={12} aria-hidden="true" />
                        حذف
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </AdminTable>
        )}
      </div>

      {/* DISCOUNT ADD MODAL */}
      {showDiscountModal && (
        <AdminModal
          size="sm"
          onClose={() => setShowDiscountModal(false)}
          title={editingDiscount ? "ویرایش کوپن تخفیف" : "صدور و فعال‌سازی کوپن تخفیف جدید"}
          description="بازه اعتبار، حداقل خرید و سقف مصرف را دقیق تنظیم کنید"
        >
          <form onSubmit={handleSaveDiscount} className="space-y-4 text-xs font-light">
              <div className="space-y-1">
                <label className="font-semibold text-black">کد تخفیف (کوپن یونیک)</label>
                <Input
                  type="text"
                  required
                  placeholder="VIP70"
                  value={discountForm.code}
                  onChange={(e) => setDiscountForm({ ...discountForm, code: e.target.value.toUpperCase() })}
                  className="text-left font-mono tracking-wider" />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-semibold text-black">نوع کسر مالی</label>
                  <select
                    value={discountForm.type}
                    onChange={(e) => setDiscountForm({ ...discountForm, type: e.target.value })}
                    className="w-full border sharp-corners" >
                    <option value="Percent">درصدی (Percent)</option>
                    <option value="Fixed">ثابت ریالی/تومانی (Fixed)</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-black">میزان کسر تخفیف</label>
                  <Input
                    type="number"
                    required
                    placeholder="مثال: ۱۵ یا ۵۰۰۰۰"
                    value={discountForm.value}
                    onChange={(e) => setDiscountForm({ ...discountForm, value: e.target.value })}
                    className="font-mono" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-semibold text-black">تاریخ آغاز اعتبار</label>
                  <Input
                    type="date"
                    required
                    value={discountForm.startsAt}
                    onChange={(e) => setDiscountForm({ ...discountForm, startsAt: e.target.value })}
                    className="w-full border sharp-corners font-mono" />
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-black">تاریخ پایان انقضا</label>
                  <Input
                    type="date"
                    required
                    value={discountForm.expiresAt}
                    onChange={(e) => setDiscountForm({ ...discountForm, expiresAt: e.target.value })}
                    className="w-full border sharp-corners font-mono" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-semibold text-black">حداقل مبلغ خرید</label>
                  <Input type="number" min={0} required value={discountForm.minimumPurchaseAmount} onChange={(e) => setDiscountForm({ ...discountForm, minimumPurchaseAmount: e.target.value })} className="font-mono" />
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-black">سقف استفاده کلی</label>
                  <Input type="number" min={1} required value={discountForm.usageLimit} onChange={(e) => setDiscountForm({ ...discountForm, usageLimit: e.target.value })} className="font-mono" />
                </div>
              </div>
              <label className="flex items-center gap-2 font-semibold"><input type="checkbox" checked={discountForm.isActive} onChange={(e) => setDiscountForm({ ...discountForm, isActive: e.target.checked })} className="size-4 accent-[#D9A8A0]" />کوپن فعال باشد</label>

              <div className="flex gap-2 pt-4 border-t border-[#ECE7E3]">
                <button
                  type="submit"
                  disabled={loading}
                  className="sharp-corners inline-flex min-h-11 items-center justify-center bg-[#1A1A1A] px-6 text-xs font-semibold text-white transition-colors hover:bg-[#D9A8A0] disabled:cursor-wait disabled:opacity-60"
                >
                  {loading ? "در حال ثبت..." : editingDiscount ? "ذخیره تغییرات" : "ثبت کوپن"}
                </button>
                <button
                  type="button"
                  onClick={() => setShowDiscountModal(false)}
                  className="sharp-corners min-h-11 border border-gray-300 px-6 text-xs text-gray-500 transition-colors hover:bg-gray-50"
                >
                  انصراف
                </button>
              </div>
          </form>
        </AdminModal>
      )}
    </>
  );
}
