"use client";

import { Minus, Plus } from "lucide-react";

import { cn } from "@/lib/utils";
import { formatCount } from "@/lib/formatPrice";

/**
 * Shared quantity stepper.
 *
 * The cart line and the product purchase panel each had their own copy of this
 * control with different heights (44/40px vs 48px), different icon sizes and
 * different disabled colours. They are unified here while keeping the two
 * behaviours that genuinely differ:
 *
 * - the cart's decrement at quantity 1 removes the line (so it is never
 *   disabled, and its label changes), which is passed via `decrementLabel`
 *   and `disableDecrementAtMin={false}`;
 * - the product panel's decrement simply stops at 1.
 *
 * RTL note: `+` renders first in source order, which places it on the RIGHT in
 * the RTL flow — matching the existing layout in both call sites.
 */
interface QuantityStepperProps {
  quantity: number;
  onIncrement: () => void;
  onDecrement: () => void;
  canIncrement?: boolean;
  /** When false, the decrement button stays enabled at quantity 1 (cart: removes the line). */
  disableDecrementAtMin?: boolean;
  size?: "default" | "large";
  incrementLabel: string;
  decrementLabel: string;
  incrementTitle?: string;
  groupLabel?: string;
  className?: string;
}

export function QuantityStepper({
  quantity,
  onIncrement,
  onDecrement,
  canIncrement = true,
  disableDecrementAtMin = true,
  size = "default",
  incrementLabel,
  decrementLabel,
  incrementTitle,
  groupLabel,
  className,
}: QuantityStepperProps) {
  const box =
    size === "large"
      ? "h-[var(--field-h-large)]"
      : "h-[var(--field-h-default)]";
  const btn = size === "large" ? "w-10 lg:w-11 " : "w-9 sm:w-11";
  const icon = size === "large" ? 13 : 12;

  return (
    <div
      role="group"
      aria-label={groupLabel}
      className={cn(
        "flex shrink-0 items-center rounded-[var(--field-radius)] border border-[var(--field-border)] bg-[var(--field-bg)]",
        box,
        className,
      )}
    >
      <button
        type="button"
        onClick={onIncrement}
        disabled={!canIncrement}
        title={!canIncrement ? incrementTitle : undefined}
        aria-label={incrementLabel}
        className={cn(
          "flex h-full items-center justify-center text-[var(--field-text)] transition-colors hover:text-[#B97970] disabled:cursor-not-allowed disabled:text-[var(--field-disabled-text)] motion-reduce:transition-none",
          btn,
        )}
      >
        <Plus size={icon} aria-hidden="true" />
      </button>

      <span
        className="price-fa min-w-9 px-1 text-center text-sm font-bold text-[var(--field-text)]"
        aria-live="polite"
      >
        {formatCount(quantity)}
      </span>

      <button
        type="button"
        onClick={onDecrement}
        disabled={disableDecrementAtMin && quantity <= 1}
        aria-label={decrementLabel}
        className={cn(
          "flex h-full items-center justify-center text-[var(--field-text)] transition-colors hover:text-[#B97970] disabled:cursor-not-allowed disabled:text-[var(--field-disabled-text)] motion-reduce:transition-none",
          btn,
        )}
      >
        <Minus size={icon} aria-hidden="true" />
      </button>
    </div>
  );
}
