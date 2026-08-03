"use client";

import { Input } from "@/components/ui/input";
import { useCheckout } from "../CheckoutContext";

/** New-address form. State and submit handler live in `CheckoutContext`. */
export default function AddressForm() {
  const {
    newAddr,
    setNewAddress,
    handleAddAddressSubmit,
    cancelAddressForm,
    editingAddressId,
    loading,
  } = useCheckout();
  const isEditing = editingAddressId !== null;

  return (
    <form onSubmit={handleAddAddressSubmit} className="border border-[#ECE7E3] p-4 lg:p-5 bg-[#FAF8F6] sharp-corners mt-3 lg:mt-4 space-y-3 lg:space-y-4">
      <h4 className="text-xs font-bold text-[#1A1A1A]">
        {isEditing ? "ویرایش آدرس تحویل" : "مشخصات آدرس جدید"}
      </h4>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 lg:gap-4">
        <div className="space-y-1">
          <label className="text-[10px] font-semibold text-[#1A1A1A]">عنوان آدرس (مثال: خانه، دفتر کار)</label>
          <Input
            type="text"
            required
            placeholder="خانه"
            value={newAddr.title}
            onChange={(e) => setNewAddress({ ...newAddr, title: e.target.value })}
            className="bg-white md:p-2.5" />
        </div>
        <div className="space-y-1">
          <label className="text-[10px] font-semibold text-[#1A1A1A]">نام و نام خانوادگی گیرنده</label>
          <Input
            type="text"
            required
            placeholder="سارا احمدی"
            value={newAddr.receiver}
            onChange={(e) => setNewAddress({ ...newAddr, receiver: e.target.value })}
            className="bg-white md:p-2.5" />
        </div>
        <div className="space-y-1">
          <label className="text-[10px] font-semibold text-[#1A1A1A]">شماره تلفن تماس گیرنده</label>
          <Input
            type="tel"
            inputMode="tel"
            required
            placeholder="09123456789"
            value={newAddr.phone}
            onChange={(e) => setNewAddress({ ...newAddr, phone: e.target.value })}
            className="bg-white md:p-2.5" />
        </div>
        <div className="space-y-1">
          <label className="text-[10px] font-semibold text-[#1A1A1A]">کد پستی (۱۰ رقمی)</label>
          <Input
            type="text"
            inputMode="numeric"
            required
            maxLength={10}
            placeholder="1939512345"
            value={newAddr.postalCode}
            onChange={(e) => setNewAddress({ ...newAddr, postalCode: e.target.value })}
            className="bg-white md:p-2.5" />
        </div>
        <div className="space-y-1">
          <label className="text-[10px] font-semibold text-[#1A1A1A]">استان</label>
          <Input
            type="text"
            required
            value={newAddr.province}
            onChange={(e) => setNewAddress({ ...newAddr, province: e.target.value })}
            className="bg-white md:p-2.5" />
        </div>
        <div className="space-y-1">
          <label className="text-[10px] font-semibold text-[#1A1A1A]">شهر</label>
          <Input
            type="text"
            required
            value={newAddr.city}
            onChange={(e) => setNewAddress({ ...newAddr, city: e.target.value })}
            className="bg-white md:p-2.5" />
        </div>
      </div>
      <div className="space-y-1">
        <label className="text-[10px] font-semibold text-[#1A1A1A]">نشانی پستی دقیق</label>
        <textarea
          required
          rows={2}
          placeholder="خیابان شریعتی، کوچه یاس، پلاک ۴..."
          value={newAddr.address}
          onChange={(e) => setNewAddress({ ...newAddr, address: e.target.value })}
          className="w-full md:p-2.5 border bg-white transition-colors" ></textarea>
      </div>
      <div className="flex flex-col sm:flex-row gap-2">
        <button
          type="submit"
          disabled={loading}
          className="sharp-corners min-h-11 cursor-pointer bg-[#1A1A1A] px-6 py-3 text-xs font-semibold text-white transition-colors touch-press hover:bg-[#D9A8A0] disabled:cursor-wait disabled:opacity-60 md:min-h-0 md:py-2.5"
        >
          {loading
            ? "در حال ذخیره..."
            : isEditing
              ? "ذخیره تغییرات آدرس"
              : "ذخیره و انتخاب آدرس"}
        </button>
        <button
          type="button"
          onClick={cancelAddressForm}
          className="border border-gray-300 text-gray-500 text-xs px-6 py-3 md:py-2.5 min-h-11 md:min-h-0 hover:bg-gray-100 transition-colors sharp-corners cursor-pointer touch-press"
        >
          انصراف
        </button>
      </div>
    </form>
  );
}
