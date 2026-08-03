"use client";
import Image from "next/image";

import { useApp } from "@/context/AppContext";
import { getCartInventoryState } from "@/lib/inventory";
import { formatToman } from "@/lib/formatPrice";

/** Miniature cart item list shown inside the order summary panel. */
export default function OrderItems() {
  const { cart } = useApp();

  return (
    <div className="space-y-3 lg:space-y-3.5 max-h-48 overflow-y-auto border-b border-[#ECE7E3]/60 pb-3 lg:pb-4">
      {cart.map((item, idx) => {
        const inventoryState = getCartInventoryState(item);
        return (
          <div key={idx} className="flex gap-3 items-center text-xs">
            <Image
              src={item.image}
              alt={item.title}
              width={40}
              height={48}
              sizes="40px"
              className="w-10 h-12 object-cover sharp-corners"
            />
            <div className="flex-1 min-w-0">
              <h4 className="font-normal text-[#1A1A1A] truncate">{item.title}</h4>
              <p className="text-[10px] text-gray-400 font-light mt-0.5">
                {item.color} / {item.size} × {item.quantity} عدد
              </p>
              {inventoryState !== "available" && (
                <p className={`mt-0.5 text-[9px] font-semibold ${
                  inventoryState === "checking" ? "text-gray-400" : "text-[#A34F47]"
                }`}>
                  {inventoryState === "checking" ? "در حال بررسی موجودی" : "نیازمند اصلاح موجودی"}
                </p>
              )}
            </div>
            <span className="font-semibold text-[#1A1A1A]">
              {formatToman((item.price * item.quantity))} تومان
            </span>
          </div>
        );
      })}
    </div>
  );
}
