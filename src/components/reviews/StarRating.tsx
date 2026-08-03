"use client";

import React, { useRef, useState } from "react";
import { Star } from "lucide-react";

interface StarRatingProps {
  /** Current value. For display this may be fractional (e.g. 4.3). */
  value: number;
  max?: number;
  size?: number;
  /** When true the component is a non-interactive display. */
  readOnly?: boolean;
  onChange?: (value: number) => void;
  ariaLabel?: string;
  className?: string;
}

const EMPTY_STAR = "#E3DED9"; // soft neutral that blends with the cream/border palette
const FILLED_STAR = "#E0A82E"; // warm gold

export default function StarRating({
  value,
  max = 5,
  size = 18,
  readOnly = false,
  onChange,
  ariaLabel,
  className = "",
}: StarRatingProps) {
  // Hooks must be called unconditionally, before any early return.
  const [hover, setHover] = useState(0);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  const label =
    ariaLabel ??
    (readOnly ? `امتیاز ${value} از ${max}` : "انتخاب امتیاز");

  /* ----------------------------- Read-only ----------------------------- */
  if (readOnly) {
    const pct = Math.max(0, Math.min(1, value / max)) * 100;
    const rowWidth = max * size;
    return (
      <div
        className={`relative inline-flex ${className}`}
        role="img"
        aria-label={label}
      >
        {/* Empty stars */}
        <div className="flex" style={{ color: EMPTY_STAR }} aria-hidden="true">
          {Array.from({ length: max }).map((_, i) => (
            <Star key={i} size={size} className="shrink-0" />
          ))}
        </div>
        {/* Filled overlay, clipped from the inline-start edge (RTL/LTR safe) */}
        <div
          className="absolute inset-y-0 overflow-hidden flex"
          style={{ insetInlineStart: 0, width: `${pct}%`, color: FILLED_STAR }}
          aria-hidden="true"
        >
          <div className="flex" style={{ width: rowWidth }}>
            {Array.from({ length: max }).map((_, i) => (
              <Star
                key={i}
                size={size}
                className="shrink-0"
                fill="currentColor"
              />
            ))}
          </div>
        </div>
      </div>
    );
  }

  /* ---------------------------- Interactive ---------------------------- */
  const active = hover || value;

  const handleKeyDown = (e: React.KeyboardEvent, index: number) => {
    let next = index;
    if (e.key === "ArrowRight" || e.key === "ArrowUp") {
      next = Math.min(max - 1, index + 1);
    } else if (e.key === "ArrowLeft" || e.key === "ArrowDown") {
      next = Math.max(0, index - 1);
    } else if (e.key === "Home") {
      next = 0;
    } else if (e.key === "End") {
      next = max - 1;
    } else {
      return;
    }
    e.preventDefault();
    refs.current[next]?.focus();
    setHover(next + 1);
  };

  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={`inline-flex items-center gap-1 ${className}`}
      onMouseLeave={() => setHover(0)}
    >
      {Array.from({ length: max }).map((_, i) => {
        const starValue = i + 1;
        const isActive = active >= starValue;
        return (
          <button
            key={i}
            ref={(el) => {
              refs.current[i] = el;
            }}
            type="button"
            role="radio"
            aria-checked={value === starValue}
            aria-label={`${starValue} از ${max} ستاره`}
            tabIndex={value === starValue || (value === 0 && i === 0) ? 0 : -1}
            className="cursor-pointer rounded-sm transition-transform hover:scale-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D9A8A0]"
            onMouseEnter={() => setHover(starValue)}
            onFocus={() => setHover(starValue)}
            onClick={() => onChange?.(starValue)}
            onKeyDown={(e) => handleKeyDown(e, i)}
          >
            <Star
              size={size}
              style={{ color: isActive ? FILLED_STAR : EMPTY_STAR }}
              fill={isActive ? FILLED_STAR : "none"}
            />
          </button>
        );
      })}
    </div>
  );
}
