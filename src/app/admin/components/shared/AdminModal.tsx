"use client";

import React, { useCallback, useEffect, useId, useRef } from "react";
import { X } from "lucide-react";

const FOCUSABLE =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

export interface AdminModalProps {
  /** Accessible dialog title, rendered in the sticky header. */
  title: React.ReactNode;
  /** Optional supporting line under the title. */
  description?: React.ReactNode;
  /** Optional icon rendered before the title. */
  icon?: React.ReactNode;
  /** Called for Escape, backdrop click and the close button. */
  onClose: () => void;
  /** Tailwind max-width utility. Defaults to a medium dialog. */
  size?: "sm" | "md" | "lg" | "xl";
  /** Extra classes on the dialog panel. */
  className?: string;
  children: React.ReactNode;
}

const SIZES: Record<NonNullable<AdminModalProps["size"]>, string> = {
  sm: "max-w-md",
  md: "max-w-2xl",
  lg: "max-w-4xl",
  xl: "max-w-5xl",
};

/**
 * Shared, accessible dialog shell for every admin modal.
 *
 * Adds the behaviours the hand-rolled modals were missing: `role="dialog"` +
 * `aria-modal`, a labelled title, Escape to dismiss, backdrop click to dismiss,
 * body scroll locking, initial focus into the panel and a focus trap so the
 * keyboard never escapes to the page behind. Visuals intentionally mirror the
 * existing panel styling (sharp corners, `#ECE7E3` hairlines).
 */
export default function AdminModal({
  title,
  description,
  icon,
  onClose,
  size = "md",
  className = "",
  children,
}: AdminModalProps) {
  const panelRef = useRef<HTMLDivElement | null>(null);
  const titleId = useId();
  const descriptionId = useId();

  const handleKeyDown = useCallback((event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "Tab") return;

    const panel = panelRef.current;
    if (!panel) return;
    const nodes = Array.from(panel.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
      (node) => node.offsetParent !== null || node === document.activeElement,
    );
    if (nodes.length === 0) return;

    const first = nodes[0];
    const last = nodes[nodes.length - 1];
    const active = document.activeElement as HTMLElement | null;

    if (event.shiftKey && (active === first || !panel.contains(active))) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && active === last) {
      event.preventDefault();
      first.focus();
    }
  }, []);

  // Escape closes from anywhere inside (or outside) the dialog. Registered on
  // the document so it works even when focus lands on a portalled child such
  // as the rich-text editor toolbar.
  useEffect(() => {
    const onEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.stopPropagation();
        onClose();
      }
    };
    document.addEventListener("keydown", onEscape, true);
    return () => document.removeEventListener("keydown", onEscape, true);
  }, [onClose]);

  // Lock background scrolling and restore focus to the trigger on close.
  useEffect(() => {
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";

    const focusTimer = window.setTimeout(() => {
      const panel = panelRef.current;
      if (!panel) return;
      const firstField = panel.querySelector<HTMLElement>(
        'input:not([type="hidden"]):not([disabled]), textarea:not([disabled]), select:not([disabled])',
      );
      (firstField ?? panel).focus({ preventScroll: true });
    }, 40);

    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = overflow;
      previouslyFocused?.focus?.({ preventScroll: true });
    };
  }, []);

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-[#1A1A1A]/60 p-3 backdrop-blur-xs sm:items-center sm:p-4 print:relative print:bg-white print:p-0"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      role="presentation"
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descriptionId : undefined}
        tabIndex={-1}
        dir="rtl"
        onKeyDown={handleKeyDown}
        className={`fade-in relative my-auto max-h-[92vh] w-full overflow-y-auto border border-[#ECE7E3] bg-white text-right shadow-2xl outline-none print:max-h-none print:overflow-visible print:shadow-none ${SIZES[size]} ${className}`}
      >
        <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-[#ECE7E3] bg-white/95 px-5 py-4 backdrop-blur-sm sm:px-8 sm:py-5">
          <div className="min-w-0">
            <h3 id={titleId} className="flex items-center gap-1.5 font-serif text-sm font-bold text-[#1A1A1A] sm:text-base">
              {icon}
              {title}
            </h3>
            {description && (
              <p id={descriptionId} className="mt-1 text-[10px] font-light text-[#6F6F6F]">
                {description}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="بستن پنجره"
            className="-me-1 flex size-9 shrink-0 items-center justify-center border border-transparent text-gray-400 transition-colors hover:border-[#ECE7E3] hover:text-[#1A1A1A] print:hidden"
          >
            <X size={18} />
          </button>
        </div>

        <div className="px-5 py-5 sm:px-8 sm:py-6">{children}</div>
      </div>
    </div>
  );
}
