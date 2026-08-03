"use client";

import { MapPin, Plus } from "lucide-react";
import { useConfirm } from "@/components/ui/ConfirmDialog";
import { useCheckout } from "../CheckoutContext";
import CheckoutSection from "./shared/CheckoutSection";
import AddressCard from "./AddressCard";
import AddressForm from "./AddressForm";

/** Shipping-address section: saved-address list, add/edit toggle and form. */
export default function AddressSection() {
  const {
    addresses,
    selectedAddressId,
    setSelectedAddressId,
    showAddForm,
    startAddAddress,
    startEditAddress,
    deleteAddress,
    loading,
  } = useCheckout();
  const confirm = useConfirm();

  const handleDelete = (id: string, title: string) =>
    confirm({
      title: "حذف آدرس",
      description: `آدرس «${title}» حذف شود؟ این عمل قابل بازگشت نیست.`,
      confirmText: "حذف",
      cancelText: "انصراف",
      variant: "danger",
      onConfirm: () => deleteAddress(id),
    });

  return (
    <CheckoutSection
      title="آدرس تحویل سفارش"
      icon={<MapPin size={18} className="text-[#D9A8A0]" />}
    >
      {/* List of current addresses */}
      {addresses.length > 0 ? (
        <div
          role="radiogroup"
          aria-label="انتخاب آدرس تحویل"
          className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:gap-4"
        >
          {addresses.map((addr) => (
            <AddressCard
              key={addr.id}
              address={addr}
              selected={selectedAddressId === addr.id}
              onSelect={() => setSelectedAddressId(addr.id)}
              onEdit={() => startEditAddress(addr)}
              onDelete={() => void handleDelete(addr.id, addr.title)}
              disabled={loading}
            />
          ))}
        </div>
      ) : (
        !showAddForm && (
          <p className="py-2 text-xs text-gray-400">
            هیچ آدرس ذخیره‌شده‌ای یافت نشد. لطفاً آدرس جدید خود را ثبت کنید.
          </p>
        )
      )}

      {/* Toggle Add Address Form Button */}
      {!showAddForm && (
        <button
          type="button"
          onClick={startAddAddress}
          className="sharp-corners mt-2 inline-flex min-h-11 items-center gap-1.5 border border-[#1A1A1A] px-4 text-xs font-semibold text-[#1A1A1A] transition-colors hover:border-[#D9A8A0] hover:bg-[#D9A8A0] hover:text-white"
        >
          <Plus size={14} aria-hidden="true" />
          افزودن آدرس جدید
        </button>
      )}

      {/* Add / Edit Address Form Panel */}
      {showAddForm && <AddressForm />}
    </CheckoutSection>
  );
}
