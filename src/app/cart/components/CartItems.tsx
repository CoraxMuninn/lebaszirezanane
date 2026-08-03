"use client";

import { useApp } from "@/context/AppContext";
import CartItemCard from "./CartItemCard";

/**
 * Right-column list of cart line items. Pulls the cart straight from the app
 * context (no discount/pricing needed here) and renders one `CartItemCard`
 * per entry, keeping the original index-based keys.
 */
export default function CartItems() {
  const { cart } = useApp();

  return (
    <>
      {cart.map((item, idx) => (
        <CartItemCard key={idx} item={item} />
      ))}
    </>
  );
}
