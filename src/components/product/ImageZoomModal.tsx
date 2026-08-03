"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, X, ZoomIn, ZoomOut } from "lucide-react";
import { formatCount } from "@/lib/formatPrice";

interface ImageZoomModalProps {
  images: string[];
  index: number;
  title: string;
  onIndexChange: (index: number) => void;
  onClose: () => void;
}

/**
 * Product-image lightbox.
 *
 * Behaviour mirrors modern fashion e-commerce viewers:
 *  - Opens on the currently selected gallery image.
 *  - Click / tap (or the zoom control) toggles between fit-to-screen and 2×.
 *  - While zoomed, dragging pans the image; on desktop the pointer position
 *    drives the transform origin so the area under the cursor stays put.
 *  - Closes via the close button, Escape, or a backdrop click.
 *  - Arrow keys and on-screen arrows move between images; the change is
 *    reported upward so the underlying gallery stays in sync.
 *
 * Accessibility: real `role="dialog"` + `aria-modal`, labelled by the product
 * title, focus moved into the dialog on open and restored to the trigger on
 * close, a Tab focus trap, and background scroll locking.
 */
export default function ImageZoomModal({
  images,
  index,
  title,
  onIndexChange,
  onClose,
}: ImageZoomModalProps) {
  const panelRef = useRef<HTMLDivElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const frameRef = useRef<HTMLDivElement | null>(null);

  const [zoomed, setZoomed] = useState(false);
  const [origin, setOrigin] = useState({ x: 50, y: 50 });
  const dragState = useRef<{ active: boolean; moved: boolean }>({ active: false, moved: false });

  const hasMultiple = images.length > 1;
  const src = images[index];

  const goTo = useCallback(
    (next: number) => {
      if (!hasMultiple) return;
      const wrapped = (next + images.length) % images.length;
      setZoomed(false);
      setOrigin({ x: 50, y: 50 });
      onIndexChange(wrapped);
    },
    [hasMultiple, images.length, onIndexChange],
  );

  // Escape / arrow keys. RTL: ArrowLeft advances, ArrowRight goes back.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      switch (event.key) {
        case "Escape":
          event.preventDefault();
          onClose();
          break;
        case "ArrowLeft":
          event.preventDefault();
          goTo(index + 1);
          break;
        case "ArrowRight":
          event.preventDefault();
          goTo(index - 1);
          break;
        default:
          break;
      }
    };
    document.addEventListener("keydown", onKeyDown, true);
    return () => document.removeEventListener("keydown", onKeyDown, true);
  }, [goTo, index, onClose]);

  // Scroll lock + initial focus + focus restore.
  useEffect(() => {
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";

    // Move focus into the dialog once the browser has painted it. A bare
    // timeout raced the mount on slower frames and left focus on the trigger
    // behind the overlay, so keyboard users had to tab back in. rAF (plus a
    // fallback frame) guarantees the node is focusable before we call focus().
    let raf2 = 0;
    const raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => {
        const target = closeButtonRef.current ?? panelRef.current;
        target?.focus({ preventScroll: true });
      });
    });

    return () => {
      cancelAnimationFrame(raf1);
      if (raf2) cancelAnimationFrame(raf2);
      document.body.style.overflow = overflow;
      previouslyFocused?.focus?.({ preventScroll: true });
    };
  }, []);

  // Keep focus inside the dialog.
  const handleTrap = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "Tab") return;
    const panel = panelRef.current;
    if (!panel) return;
    const nodes = Array.from(
      panel.querySelectorAll<HTMLElement>('button:not([disabled]), [tabindex]:not([tabindex="-1"])'),
    ).filter((node) => node.offsetParent !== null);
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
  };

  const pointFromEvent = (event: React.MouseEvent | React.TouchEvent) => {
    const frame = frameRef.current;
    if (!frame) return { x: 50, y: 50 };
    const rect = frame.getBoundingClientRect();
    const point = "touches" in event ? event.touches[0] : event;
    if (!point) return { x: 50, y: 50 };
    return {
      x: Math.min(100, Math.max(0, ((point.clientX - rect.left) / rect.width) * 100)),
      y: Math.min(100, Math.max(0, ((point.clientY - rect.top) / rect.height) * 100)),
    };
  };

  const toggleZoom = (event: React.MouseEvent | React.TouchEvent) => {
    if (dragState.current.moved) return; // a pan gesture, not a tap
    setOrigin(zoomed ? { x: 50, y: 50 } : pointFromEvent(event));
    setZoomed((value) => !value);
  };

  return (
    <div
      className="fixed inset-0 z-[120] flex flex-col bg-[#1A1A1A]/92 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      role="presentation"
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={`نمای بزرگ ${title}`}
        dir="rtl"
        onKeyDown={handleTrap}
        tabIndex={-1}
        className="flex h-full w-full flex-col outline-none"
      >
        {/* Toolbar */}
        <div className="flex shrink-0 items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <p className="min-w-0 truncate text-xs font-light text-white/80">
            {title}
            {hasMultiple && (
              <span className="price-fa ms-2 text-white/50">
                {formatCount((index + 1))}/{formatCount(images.length)}
              </span>
            )}
          </p>

          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                setOrigin({ x: 50, y: 50 });
                setZoomed((value) => !value);
              }}
              aria-label={zoomed ? "کوچک‌نمایی تصویر" : "بزرگ‌نمایی تصویر"}
              aria-pressed={zoomed}
              className="flex size-11 items-center justify-center border border-white/20 text-white transition-colors hover:border-[#D9A8A0] hover:text-[#D9A8A0]"
            >
              {zoomed ? <ZoomOut size={17} aria-hidden="true" /> : <ZoomIn size={17} aria-hidden="true" />}
            </button>
            <button
              ref={closeButtonRef}
              type="button"
              onClick={onClose}
              aria-label="بستن نمای بزرگ"
              className="flex size-11 items-center justify-center border border-white/20 text-white transition-colors hover:border-[#D9A8A0] hover:text-[#D9A8A0]"
            >
              <X size={18} aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Stage */}
        <div
          className="relative flex min-h-0 flex-1 items-center justify-center px-3 pb-3 sm:px-6 sm:pb-6"
          onMouseDown={(event) => {
            // Clicking the padding around the image also dismisses.
            if (event.target === event.currentTarget) onClose();
          }}
        >
          <div
            ref={frameRef}
            className={`relative h-full w-full max-w-4xl overflow-hidden ${
              zoomed ? "cursor-zoom-out" : "cursor-zoom-in"
            }`}
            onClick={toggleZoom}
            onMouseMove={(event) => {
              if (!zoomed) return;
              setOrigin(pointFromEvent(event));
            }}
            onTouchStart={() => {
              dragState.current = { active: true, moved: false };
            }}
            onTouchMove={(event) => {
              if (!zoomed) return;
              dragState.current.moved = true;
              setOrigin(pointFromEvent(event));
            }}
            onTouchEnd={() => {
              dragState.current.active = false;
              // Reset after the click handler has read `moved`.
              window.setTimeout(() => {
                dragState.current.moved = false;
              }, 0);
            }}
          >
            <Image
              key={src}
              src={src}
              alt={`${title} — نمای بزرگ ${formatCount((index + 1))}`}
              fill
              /* The stage renders at up to 2× while zoomed, so request a source
                 wide enough for that magnification instead of the 1× viewport
                 width — otherwise the browser picks a candidate sized for the
                 unzoomed view and 2× is a visible upscale. `quality` is raised
                 because this is the one place a shopper inspects fabric/detail.
                 No new image is stored: this only changes which width Next.js
                 requests from the existing optimizer. */
              sizes="200vw"
              quality={90}
              priority
              className="select-none object-contain transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)]"
              style={{
                transform: zoomed ? "scale(2)" : "scale(1)",
                transformOrigin: `${origin.x}% ${origin.y}%`,
              }}
              draggable={false}
            />
          </div>

          {/* Prev / next — RTL: left arrow advances */}
          {hasMultiple && (
            <>
              <button
                type="button"
                onClick={() => goTo(index + 1)}
                aria-label="تصویر بعدی"
                className="absolute left-2 top-1/2 flex size-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-black/30 text-white transition-colors hover:border-[#D9A8A0] hover:text-[#D9A8A0] sm:left-6"
              >
                <ChevronLeft size={20} aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => goTo(index - 1)}
                aria-label="تصویر قبلی"
                className="absolute right-2 top-1/2 flex size-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-black/30 text-white transition-colors hover:border-[#D9A8A0] hover:text-[#D9A8A0] sm:right-6"
              >
                <ChevronRight size={20} aria-hidden="true" />
              </button>
            </>
          )}
        </div>

        {/* Thumbnail rail */}
        {hasMultiple && (
          <div className="scrollbar-none flex shrink-0 justify-center gap-2 overflow-x-auto px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
            {images.map((image, idx) => (
              <button
                key={image + idx}
                type="button"
                onClick={() => goTo(idx)}
                aria-label={`نمایش تصویر ${formatCount((idx + 1))}`}
                aria-current={idx === index}
                className={`relative h-16 w-13 shrink-0 overflow-hidden border transition-colors ${
                  idx === index ? "border-[#D9A8A0]" : "border-white/20 opacity-60 hover:opacity-100"
                }`}
              >
                <Image src={image} alt="" fill sizes="52px" className="object-cover" />
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
