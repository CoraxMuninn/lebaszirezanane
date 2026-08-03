"use client";

import { Check, Pencil, Trash2 } from "lucide-react";
import type { Address } from "../CheckoutContext";

interface AddressCardProps {
  address: Address;
  selected: boolean;
  onSelect: () => void;
  onEdit: () => void;
  onDelete: () => void;
  disabled?: boolean;
}

/**
 * A single selectable saved-address card.
 *
 * Selection is a real radio input (was a plain `onClick` div, so it could not
 * be reached or operated by keyboard and announced nothing). Edit/Delete sit
 * outside the label so they never trigger selection.
 */
export default function AddressCard({
  address,
  selected,
  onSelect,
  onEdit,
  onDelete,
  disabled = false,
}: AddressCardProps) {
  return (
    <div
      className={`sharp-corners flex flex-col justify-between border p-4 transition-colors ${
        selected ? "border-[#D9A8A0] bg-[#FAF8F6]" : "border-[#ECE7E3] hover:border-gray-400"
      }`}
    >
      <label className="flex cursor-pointer items-start gap-2.5">
        <input
          type="radio"
          name="checkout-address"
          value={address.id}
          checked={selected}
          onChange={onSelect}
          className="sr-only"
        />
        <span
          aria-hidden="true"
          className={`mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full border transition-colors ${
            selected ? "border-[#D9A8A0] bg-[#D9A8A0] text-white" : "border-[#D6CFCA] bg-white"
          }`}
        >
          {selected && <Check size={10} strokeWidth={3} />}
        </span>

        <span className="min-w-0 flex-1 space-y-2">
          <span className="flex flex-wrap items-center justify-between gap-2">
            <strong className="text-xs font-bold text-[#1A1A1A]">{address.title}</strong>
            <span className="font-mono text-[10px] text-gray-400">گیرنده: {address.receiver}</span>
          </span>
          <span className="block text-[11px] leading-relaxed text-[#6F6F6F]">
            {address.province}، {address.city}، {address.address}
          </span>
          <span className="block pt-1 font-mono text-[10px] text-gray-400">
            کد پستی: {address.postalCode} | تلفن: {address.phone}
          </span>
        </span>
      </label>

      <div className="mt-3 flex justify-end gap-1 border-t border-[#ECE7E3]/70 pt-2">
        <button
          type="button"
          onClick={onEdit}
          disabled={disabled}
          aria-label={`ویرایش آدرس ${address.title}`}
          className="inline-flex min-h-9 items-center gap-1 px-2 text-[11px] font-semibold text-[#B97970] transition-colors hover:bg-white disabled:opacity-50"
        >
          <Pencil size={12} aria-hidden="true" />
          ویرایش
        </button>
        <button
          type="button"
          onClick={onDelete}
          disabled={disabled}
          aria-label={`حذف آدرس ${address.title}`}
          className="inline-flex min-h-9 items-center gap-1 px-2 text-[11px] font-semibold text-red-500 transition-colors hover:bg-red-50 hover:text-red-700 disabled:opacity-50"
        >
          <Trash2 size={12} aria-hidden="true" />
          حذف
        </button>
      </div>
    </div>
  );
}
