"use client";
import Image from "next/image";

import Link from "next/link";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import { useApp, type CartItem } from "@/context/AppContext";
import { getCartInventoryState } from "@/lib/inventory";
import OutOfStockBadge from "@/components/product/OutOfStockBadge";
import { formatToman, formatCount } from "@/lib/formatPrice";
import { QuantityStepper } from "@/components/ui/quantity-stepper";

/**
 * A single cart line item: thumbnail, product info, quantity stepper and
 * remove button. All interactions are delegated to the app context actions,
 * identical to the original inline behavior.
 */
export default function CartItemCard({ item }: { item: CartItem }) {
  const { removeFromCart, updateCartQuantity, addToCart } = useApp();
  const inventoryState = getCartInventoryState(item);
  const canIncrease = inventoryState === "available"
    && item.quantity < (item.availableStock ?? 0);

  const handleIncrease = () =>
    updateCartQuantity(item.productId, item.color, item.size, item.quantity + 1);

  // Stepping down from 1 removes the line, so say so explicitly rather than
  // letting the row vanish with no explanation.
  const handleDecrease = () => {
    if (item.quantity <= 1) {
      handleRemove();
      return;
    }
    updateCartQuantity(item.productId, item.color, item.size, item.quantity - 1);
  };

  /**
   * Removing an item previously gave no feedback at all — the row just
   * disappeared. Surface it through the project-wide Sonner toaster, with an
   * undo that re-adds the exact same line (no new cart state involved).
   */
  const handleRemove = () => {
    removeFromCart(item.productId, item.color, item.size);
    toast.success(`«${item.title}» از سبد خرید حذف شد.`, {
      action: {
        label: "بازگرداندن",
        onClick: () => addToCart({ ...item, quantity: item.quantity }),
      },
    });
  };

  return (
    <div className="flex items-center gap-2.5 sm:gap-3 lg:gap-4 p-2.5 sm:p-3 lg:p-4 border border-[#ECE7E3] sharp-corners bg-white shadow-sm">
      {/* Product Thumbnail */}
      <div className="relative h-[4.5rem] w-14 shrink-0 overflow-hidden bg-gray-50 sm:h-20 sm:w-16 lg:h-24 lg:w-20">
        <Image
          src={item.image}
          alt={item.title}
          fill
          sizes="(max-width: 640px) 56px, (max-width: 1024px) 64px, 80px"
          className="object-cover"
        />
        {inventoryState === "unavailable" && (
          <OutOfStockBadge
            placement="overlay"
            overlayClassName="bottom-1 inset-x-1"
            className="gap-1 px-1.5 py-1 text-[7px]"
          />
        )}
      </div>

      {/* Item Info */}
      <div className="flex-1 min-w-0">
        <Link
          href={`/product/${item.productId}`}
          className="font-medium text-xs sm:text-sm p-3 text-[#1A1A1A] hover:text-[#D9A8A0] transition-colors line-clamp-1"
        >
          {item.title}
        </Link>
        <div className="flex flex-wrap gap-x-4 gap-y-1 mt-1 text-[11px] text-[#6F6F6F] font-light">
          <span>رنگ: <strong className="text-[#1A1A1A] font-normal">{item.color}</strong></span>
          <span>سایز: <strong className="text-[#1A1A1A] font-normal">{item.size}</strong></span>
        </div>
        <div className="mt-2 flex flex-wrap items-baseline gap-x-2">
          <strong className="text-xs font-semibold text-[#1A1A1A]">
            {formatToman((item.price * item.quantity))} تومان
          </strong>
          {item.quantity > 1 && (
            <span className="text-[10px] font-light text-gray-400">
              ({formatToman(item.price)} × {formatCount(item.quantity)})
            </span>
          )}
        </div>
        {inventoryState !== "available" && (
          <p className={`mt-1 text-[9px] font-semibold ${
            inventoryState === "checking" ? "text-gray-400" : "text-[#A34F47]"
          }`}>
            {inventoryState === "checking"
              ? "در حال بررسی موجودی"
              : inventoryState === "insufficient"
                ? `تنها ${formatCount((item.availableStock ?? 0))} عدد موجود است`
                : "این رنگ و سایز ناموجود است"}
          </p>
        )}
      </div>

      {/* Quantity Changer — shared stepper. Decrement stays enabled at 1
          because it removes the line (see handleDecrease). */}
      <QuantityStepper
        quantity={item.quantity}
        onIncrement={handleIncrease}
        onDecrement={handleDecrease}
        canIncrement={canIncrease}
        className="h-10 lg:h-[var(--field-h-default)]"
        disableDecrementAtMin={false}
        incrementTitle="بیش از موجودی انبار قابل افزایش نیست"
        incrementLabel={`افزایش تعداد ${item.title}`}
        decrementLabel={item.quantity <= 1 ? `حذف ${item.title}` : `کاهش تعداد ${item.title}`}
        groupLabel={`تعداد ${item.title}`}
      />

      {/* Delete Button */}
      <button
        type="button"
        onClick={handleRemove}
        className="flex min-h-11 min-w-11 cursor-pointer items-center justify-center text-gray-400 transition-colors hover:text-red-500"
        aria-label={`حذف ${item.title} از سبد خرید`}
      >
        <Trash2 size={16} aria-hidden="true" />
      </button>
    </div>
  );
}
