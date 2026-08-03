"use client";

import { Plus, MapPin, Trash2, X, Pencil } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useAccount } from "../AccountContext";
import AccountCard from "./shared/AccountCard";
import AccountEmptyState from "./shared/AccountEmptyState";

/** This form sits on a #FAF8F6 panel, so its fields are white-filled rather
 *  than using the shared Input default fill. */
const FIELD = "bg-white p-2.5";

/** The textarea is not a shadcn `Input`, so it keeps the full field styling. */
const TEXTAREA =
  "w-full bg-white";

/** Addresses tab: add-address form + saved address cards with delete. */
export default function AddressSection() {
  const {
    addresses,
    showAddForm,
    newAddr,
    setNewAddress,
    editingAddressId,
    startAddAddress,
    startEditAddress,
    cancelAddressForm,
    handleSaveAddress,
    handleDeleteAddress,
    loading,
  } = useAccount();

  const isEditing = editingAddressId !== null;

  const addButton = (
    <button
      type="button"
      onClick={startAddAddress}
      className="sharp-corners inline-flex min-h-11 items-center gap-1 border border-[#ECE7E3] bg-white px-4 text-[11px] font-bold text-[#B97970] transition-colors hover:border-[#D9A8A0] hover:bg-[#FAF8F6]"
    >
      <Plus size={14} aria-hidden="true" />
      افزودن آدرس جدید
    </button>
  );

  return (
    <div className="space-y-4 min-[1025px]:space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#ECE7E3] pb-2.5 min-[1025px]:pb-3">
        <h2 className="text-sm font-bold text-[#1A1A1A]">نشانی‌های ارسال من</h2>
        {!showAddForm && addresses.length > 0 && addButton}
      </div>

      {/* Add Address Form Panel */}
      {showAddForm && (
        <form
          onSubmit={handleSaveAddress}
          aria-label={isEditing ? "ویرایش آدرس تحویل" : "ثبت آدرس تحویل جدید"}
          className="sharp-corners space-y-3 border border-[#ECE7E3] bg-[#FAF8F6] p-3.5 min-[1025px]:space-y-4 min-[1025px]:p-5"
        >
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-xs font-bold text-[#1A1A1A]">
              {isEditing ? "ویرایش آدرس تحویل" : "ثبت آدرس تحویل جدید"}
            </h3>
            <button
              type="button"
              onClick={cancelAddressForm}
              aria-label="بستن فرم آدرس"
              className="inline-flex size-9 items-center justify-center text-gray-400 transition-colors hover:text-[#1A1A1A]"
            >
              <X size={16} aria-hidden="true" />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 min-[1025px]:gap-4">
            <label className="space-y-1">
              <span className="text-[10px] font-semibold text-[#1A1A1A]">عنوان آدرس (مثال: خانه، دفتر کار)</span>
              <Input
                type="text"
                required
                placeholder="خانه"
                value={newAddr.title}
                onChange={(e) => setNewAddress({ ...newAddr, title: e.target.value })}
                className={FIELD}
              />
            </label>
            <label className="space-y-1">
              <span className="text-[10px] font-semibold text-[#1A1A1A]">نام و نام خانوادگی گیرنده</span>
              <Input
                type="text"
                required
                placeholder="نام کامل گیرنده"
                value={newAddr.receiver}
                onChange={(e) => setNewAddress({ ...newAddr, receiver: e.target.value })}
                className={FIELD}
              />
            </label>
            <label className="space-y-1">
              <span className="text-[10px] font-semibold text-[#1A1A1A]">شماره تلفن همراه گیرنده</span>
              <Input
                type="tel"
                required
                inputMode="numeric"
                pattern="09[0-9]{9}"
                title="شماره موبایل ۱۱ رقمی و با ۰۹ شروع شود."
                placeholder="09123456789"
                value={newAddr.phone}
                onChange={(e) => setNewAddress({ ...newAddr, phone: e.target.value })}
                className={`${FIELD} font-mono`}
              />
            </label>
            <label className="space-y-1">
              <span className="text-[10px] font-semibold text-[#1A1A1A]">کد پستی (۱۰ رقمی)</span>
              <Input
                type="text"
                required
                inputMode="numeric"
                maxLength={10}
                pattern="[0-9]{10}"
                title="کد پستی باید دقیقاً ۱۰ رقم باشد."
                placeholder="1939512345"
                value={newAddr.postalCode}
                onChange={(e) => setNewAddress({ ...newAddr, postalCode: e.target.value })}
                className={`${FIELD} font-mono`}
              />
            </label>
            <label className="space-y-1">
              <span className="text-[10px] font-semibold text-[#1A1A1A]">استان</span>
              <Input
                type="text"
                required
                value={newAddr.province}
                onChange={(e) => setNewAddress({ ...newAddr, province: e.target.value })}
                className={FIELD}
              />
            </label>
            <label className="space-y-1">
              <span className="text-[10px] font-semibold text-[#1A1A1A]">شهر</span>
              <Input
                type="text"
                required
                value={newAddr.city}
                onChange={(e) => setNewAddress({ ...newAddr, city: e.target.value })}
                className={FIELD}
              />
            </label>
          </div>

          <label className="block space-y-1">
            <span className="text-[10px] font-semibold text-[#1A1A1A]">نشانی پستی دقیق</span>
            <textarea
              required
              rows={2}
              placeholder="خیابان شریعتی، کوچه یاس، پلاک ۴..."
              value={newAddr.address}
              onChange={(e) => setNewAddress({ ...newAddr, address: e.target.value })}
              className={TEXTAREA}
            />
          </label>

          <div className="flex flex-col gap-2 pt-1 sm:flex-row">
            <button
              type="submit"
              disabled={loading}
              className="sharp-corners inline-flex min-h-11 items-center justify-center bg-[#1A1A1A] px-6 text-xs font-semibold text-white transition-colors hover:bg-[#D9A8A0] disabled:cursor-wait disabled:opacity-60"
            >
              {loading
                ? isEditing
                  ? "در حال به‌روزرسانی..."
                  : "در حال ثبت..."
                : isEditing
                  ? "ذخیره تغییرات آدرس"
                  : "ثبت آدرس جدید"}
            </button>
            <button
              type="button"
              onClick={cancelAddressForm}
              className="sharp-corners inline-flex min-h-11 items-center justify-center border border-gray-300 px-6 text-xs text-gray-500 transition-colors hover:bg-gray-100"
            >
              انصراف
            </button>
          </div>
        </form>
      )}

      {addresses.length === 0 ? (
        !showAddForm && (
          <AccountEmptyState
            icon={<MapPin size={36} className="mx-auto mb-3 text-gray-300" aria-hidden="true" />}
            message="هیچ آدرسی ثبت نکرده‌اید."
            description="با ثبت آدرس، مرحله تسویه حساب سریع‌تر انجام می‌شود."
            action={addButton}
          />
        )
      ) : (
        <ul className="grid grid-cols-1 gap-3 md:grid-cols-2 min-[1025px]:gap-4">
          {addresses.map((addr) => (
            <li key={addr.id}>
              <AccountCard className="flex h-full flex-col justify-between space-y-2.5 border border-[#ECE7E3] bg-white p-4 shadow-sm transition-colors hover:border-[#D9A8A0]/60 min-[1025px]:space-y-3 min-[1025px]:p-5">
                <div className="space-y-2 text-xs">
                  <div className="flex items-center justify-between gap-2 border-b border-[#F3EFEC] pb-2">
                    <strong className="text-sm font-semibold text-[#1A1A1A]">{addr.title}</strong>
                    <span className="text-[10px] text-gray-400">گیرنده: {addr.receiver}</span>
                  </div>
                  <p className="text-xs font-light leading-relaxed text-[#6F6F6F]">
                    {addr.province}، {addr.city}، {addr.address}
                  </p>
                  <p className="text-[10px] text-gray-400">
                    کد پستی: <span className="font-mono">{addr.postalCode}</span> | تلفن:{" "}
                    <span className="font-mono">{addr.phone}</span>
                  </p>
                </div>
                <div className="flex justify-end gap-1 border-t border-[#F3EFEC] pt-2">
                  <button
                    type="button"
                    onClick={() => startEditAddress(addr)}
                    disabled={loading}
                    aria-label={`ویرایش آدرس ${addr.title}`}
                    className="inline-flex min-h-9 items-center gap-1 px-2 text-xs text-[#B97970] transition-colors hover:bg-[#FAF8F6] disabled:opacity-50"
                  >
                    <Pencil size={13} aria-hidden="true" />
                    ویرایش
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteAddress(addr.id)}
                    disabled={loading}
                    aria-label={`حذف آدرس ${addr.title}`}
                    className="inline-flex min-h-9 items-center gap-1 px-2 text-xs text-red-500 transition-colors hover:bg-red-50 hover:text-red-700 disabled:opacity-50"
                  >
                    <Trash2 size={13} aria-hidden="true" />
                    حذف
                  </button>
                </div>
              </AccountCard>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
