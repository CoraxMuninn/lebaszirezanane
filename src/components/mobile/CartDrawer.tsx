"use client";

import React, { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ShoppingBag, X, Plus, Minus, Trash2, ArrowLeft } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { useSwipeToClose } from "./useSwipeToClose";
import { getCartInventoryState } from "@/lib/inventory";
import { formatToman, formatCount } from "@/lib/formatPrice";

interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
}

/**
 * Mobile cart drawer sliding in from the LEFT edge.
 * Transform/opacity-only animation, backdrop blur, swipe-to-close.
 * Stays mounted (inert when closed) so open/close stays buttery smooth.
 */
export default function CartDrawer({ open, onClose }: CartDrawerProps) {
  const { cart, cartReady, cartSyncError, retryCartSync, updateCartQuantity, removeFromCart } = useApp();
  const router = useRouter();
  const { panelRef, onTouchStart, onTouchMove, onTouchEnd } = useSwipeToClose(
    "left",
    onClose
  );
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  const cartCount = cart.reduce((acc, item) => acc + item.quantity, 0);
  const totalAmount = cart.reduce((acc, item) => acc + item.price * item.quantity, 0);
  const inventoryStates = cart.map(getCartInventoryState);
  const inventoryChecking = inventoryStates.some((state) => state === "checking");
  const hasInventoryIssues = inventoryStates.some(
    (state) => state === "unavailable" || state === "insufficient",
  );

  // Move focus into the dialog when it opens.
  useEffect(() => {
    if (open) closeBtnRef.current?.focus({ preventScroll: true });
  }, [open]);

  const go = (href: string) => {
    onClose();
    router.push(href);
  };

  return (
    <div
      className={`md:hidden fixed inset-0 z-50 ${open ? "" : "pointer-events-none"}`}
      aria-hidden={!open}
      inert={!open}
    >
      {/* Backdrop */}
      <div
        onClick={onClose}
        aria-hidden="true"
        className={`absolute inset-0 bg-[#1A1A1A]/40 backdrop-blur-sm transition-opacity duration-300 ${
          open ? "opacity-100" : "opacity-0"
        }`}
      />

      {/* Panel — left side */}
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label="سبد خرید"
        dir="rtl"
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
        className={`absolute inset-y-0 left-0 w-[88vw] max-w-sm bg-white shadow-2xl flex flex-col will-change-transform transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] overscroll-contain ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
        style={{
          paddingTop: "env(safe-area-inset-top)",
          paddingBottom: "env(safe-area-inset-bottom)",
        }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 h-14 border-b border-[#ECE7E3] shrink-0">
          <h2 className="text-sm font-bold text-[#1A1A1A] flex items-center gap-2">
            <ShoppingBag size={17} className="text-[#D9A8A0]" />
            سبد خرید
            {cartCount > 0 && (
              <span className="text-[10px] font-semibold text-[#6F6F6F]">
                ({formatCount(cartCount)} کالا)
              </span>
            )}
          </h2>
          <button
            ref={closeBtnRef}
            onClick={onClose}
            className="w-11 h-11 -ml-2 flex items-center justify-center text-gray-400 active:text-[#1A1A1A] transition-colors"
            aria-label="بستن سبد خرید"
          >
            <X size={20} />
          </button>
        </div>

        {!cartReady ? (
          cartSyncError ? (
            <div className="flex flex-1 flex-col items-center justify-center px-6 text-center" role="alert">
              <p className="text-xs leading-6 text-red-700">{cartSyncError}</p>
              <button type="button" onClick={retryCartSync} className="mt-4 min-h-11 bg-[#1A1A1A] px-5 text-xs font-semibold text-white">
                تلاش دوباره
              </button>
            </div>
          ) : (
            <div className="flex-1 space-y-4 p-4" role="status" aria-label="در حال همگام‌سازی سبد خرید">
              {Array.from({ length: 3 }).map((_, index) => (
                <div key={index} className="flex animate-pulse gap-3 border-b border-[#ECE7E3] pb-4">
                  <div className="h-20 w-16 shrink-0 bg-[#F1EDEA]" />
                  <div className="flex-1 space-y-3 py-1">
                    <div className="h-3 w-3/4 bg-[#F1EDEA]" />
                    <div className="h-3 w-1/2 bg-[#F5F2F0]" />
                    <div className="h-4 w-24 bg-[#F1EDEA]" />
                  </div>
                </div>
              ))}
            </div>
          )
        ) : cart.length === 0 ? (
          /* Empty state */
          <div className="flex-1 flex flex-col items-center justify-center gap-4 px-8 text-center">
            <div className="w-16 h-16 rounded-full bg-[#FAF8F6] border border-[#ECE7E3] flex items-center justify-center">
              <ShoppingBag size={24} className="text-[#D9A8A0]" />
            </div>
            <p className="text-sm font-semibold text-[#1A1A1A]">سبد خرید شما خالی است</p>
            <p className="text-xs text-[#6F6F6F] font-light leading-relaxed">
              کلکسیون ما منتظر شماست؛ از فروشگاه دیدن کنید.
            </p>
            <button
              onClick={() => go("/shop")}
              className="mt-2 inline-flex items-center gap-2 bg-[#1A1A1A] text-white px-8 h-12 text-xs font-semibold tracking-wider active:bg-[#D9A8A0] transition-colors sharp-corners"
            >
              مشاهده محصولات
              <ArrowLeft size={14} />
            </button>
          </div>
        ) : (
          <>
            {/* Items */}
            <div className="flex-1 overflow-y-auto overscroll-contain divide-y divide-[#ECE7E3]/60">
              {cart.map((item) => {
                const inventoryState = getCartInventoryState(item);
                const canIncrease = inventoryState === "available"
                  && item.quantity < (item.availableStock ?? 0);
                return (
                  <div
                    key={`${item.productId}-${item.color}-${item.size}`}
                    className="flex gap-3 p-4"
                  >
                  <Link
                    href={`/product/${item.productId}`}
                    onClick={onClose}
                    className="shrink-0"
                  >
                    <Image
                      src={item.image}
                      alt={item.title}
                      width={64}
                      height={80}
                      className="w-16 h-20 object-cover bg-[#FAF8F6] sharp-corners border border-[#ECE7E3]/50"
                    />
                  </Link>
                  <div className="flex-1 min-w-0 flex flex-col">
                    <p className="text-xs font-semibold text-[#1A1A1A] line-clamp-1">
                      {item.title}
                    </p>
                    <p className="text-[10px] text-[#6F6F6F] font-light mt-0.5">
                      {item.color} / {item.size}
                    </p>
                    <p className="text-xs font-bold text-[#1A1A1A] mt-1">
                      {formatToman(item.price)}{" "}
                      <span className="font-light text-[10px]">تومان</span>
                    </p>
                    {inventoryState !== "available" && (
                      <p className={`mt-1 text-[9px] font-semibold ${
                        inventoryState === "checking" ? "text-gray-400" : "text-[#A34F47]"
                      }`}>
                        {inventoryState === "checking"
                          ? "در حال بررسی موجودی"
                          : inventoryState === "insufficient"
                            ? `تنها ${formatCount((item.availableStock ?? 0))} عدد موجود است`
                            : "ناموجود"}
                      </p>
                    )}

                    <div className="flex items-center justify-between mt-auto pt-1.5">
                      {/* Quantity stepper — 44px touch rows */}
                      <div className="flex items-center border border-[#ECE7E3] bg-[#FAF8F6] sharp-corners">
                        <button
                          onClick={() =>
                            updateCartQuantity(item.productId, item.color, item.size, item.quantity + 1)
                          }
                          disabled={!canIncrease}
                          className="w-9 h-9 flex items-center justify-center text-[#1A1A1A] active:text-[#D9A8A0] disabled:text-gray-300"
                          aria-label="افزایش تعداد"
                        >
                          <Plus size={13} />
                        </button>
                        <span className="w-8 text-center text-xs font-bold" aria-live="polite">
                          {formatCount(item.quantity)}
                        </span>
                        <button
                          onClick={() =>
                            updateCartQuantity(item.productId, item.color, item.size, item.quantity - 1)
                          }
                          className="w-9 h-9 flex items-center justify-center text-[#1A1A1A] active:text-[#D9A8A0]"
                          aria-label="کاهش تعداد"
                        >
                          <Minus size={13} />
                        </button>
                      </div>
                      <button
                        onClick={() => removeFromCart(item.productId, item.color, item.size)}
                        className="w-9 h-9 flex items-center justify-center text-gray-400 active:text-red-500 transition-colors"
                        aria-label={`حذف ${item.title}`}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                </div>
                );
              })}
            </div>

            {/* Footer / totals */}
            <div className="shrink-0 border-t border-[#ECE7E3] bg-[#FAF8F6] p-4 space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span className="font-semibold text-[#1A1A1A]">جمع کل</span>
                <span className="font-bold text-[#1A1A1A] font-serif">
                  {formatToman(totalAmount)}{" "}
                  <span className="text-[10px] font-sans font-light">تومان</span>
                </span>
              </div>
              <button
                onClick={() => go("/checkout")}
                disabled={inventoryChecking || hasInventoryIssues}
                className="w-full h-12 bg-[#1A1A1A] text-white text-xs font-semibold tracking-wider active:bg-[#D9A8A0] transition-colors sharp-corners flex items-center justify-center gap-2 disabled:bg-[#DED7D3] disabled:text-white"
              >
                {inventoryChecking
                  ? "در حال بررسی موجودی..."
                  : hasInventoryIssues
                    ? "اصلاح اقلام ناموجود"
                    : "ادامه و تسویه حساب"}
                {!inventoryChecking && !hasInventoryIssues && <ArrowLeft size={14} />}
              </button>
              <button
                onClick={() => go("/cart")}
                className="w-full h-11 bg-white border border-[#ECE7E3] text-[#1A1A1A] text-xs font-semibold active:border-[#D9A8A0] active:text-[#D9A8A0] transition-colors sharp-corners"
              >
                مشاهده کامل سبد خرید
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
