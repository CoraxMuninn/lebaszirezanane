"use client";

import React from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { formatCount } from "@/lib/formatPrice";

type HeaderIconButtonBaseProps = {
  /** Accessible name announced by screen readers (the glyph itself is silent). */
  label: string;
  /** Optional counter rendered as a badge; omitted entirely when zero. */
  badgeCount?: number;
  /** Badge background utility, so each action keeps its own brand color. */
  badgeClassName?: string;
  className?: string;
  children: React.ReactNode;
};

/**
 * An action is either navigational (`href`) or in-page (`onClick`) — never
 * both, and never neither. The union makes that a compile-time guarantee.
 */
type HeaderIconButtonProps = HeaderIconButtonBaseProps &
  ({ href: string; onClick?: never } | { href?: never; onClick: () => void });

/**
 * Shared primitive for every desktop header action (search / wishlist / cart /
 * account).
 *
 * It renders one square hit area of a single, centrally-defined size, which is
 * what lets the action cluster align perfectly and space itself with a flex
 * `gap` alone — no per-icon margins, no magic numbers, and identical geometry
 * whether the action is a `<Link>` or a `<button>` (so the logged-out ⇄
 * logged-in swap cannot shift the layout).
 *
 * Sizing: 32px from `md` keeps the four-icon cluster narrow enough for the
 * centered grid to stay perfectly symmetric at the 768px breakpoint; it grows
 * to 40px from `lg`, where there is room for a comfortable desktop target.
 */
export default function HeaderIconButton({
  label,
  badgeCount,
  badgeClassName,
  className,
  href,
  onClick,
  children,
}: HeaderIconButtonProps) {
  const content = (
    // The glyph wrapper is the badge's positioning context, so the badge hugs
    // the icon itself and stays correctly placed at every button size.
    <span className="relative inline-flex items-center justify-center">
      {children}
      {badgeCount !== undefined && badgeCount > 0 && (
        <span
          // The count is already part of the action's accessible name, so the
          // badge is decorative for assistive technology.
          aria-hidden="true"
          className={cn(
            // The badge is the one element that genuinely needs absolute
            // positioning: it overlaps the glyph by design. `-start-1` keeps it
            // on the RTL-correct (inline-start) corner.
            "absolute -top-1 -start-1 flex h-4 min-w-4 items-center justify-center rounded-full px-1",
            "text-[9px] font-bold leading-none text-white tabular-nums",
            badgeClassName
          )}
        >
          {formatCount(badgeCount)}
        </span>
      )}
    </span>
  );

  const classes = cn(
    "relative inline-flex size-8 lg:size-10 shrink-0 items-center justify-center",
    "cursor-pointer text-[#1A1A1A] transition-colors hover:text-[#D9A8A0]",
    className
  );

  if (href) {
    return (
      <Link href={href} aria-label={label} className={classes}>
        {content}
      </Link>
    );
  }

  return (
    <button type="button" onClick={onClick} aria-label={label} className={classes}>
      {content}
    </button>
  );
}
