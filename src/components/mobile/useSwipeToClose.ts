"use client";

import { useRef, useCallback } from "react";

/**
 * Lightweight swipe-to-close for edge drawers.
 *
 * Attaches touch handlers to a drawer panel and translates it directly via
 * the DOM (GPU transform only — zero React re-renders while dragging).
 * When the drag passes the distance or velocity threshold, `onClose` fires;
 * otherwise the panel springs back.
 *
 * @param side  "left"  → panel lives on the left edge, closes by swiping left.
 *              "right" → panel lives on the right edge, closes by swiping right.
 */
export function useSwipeToClose(side: "left" | "right", onClose: () => void) {
  const panelRef = useRef<HTMLDivElement | null>(null);
  const startX = useRef(0);
  const startY = useRef(0);
  const currentX = useRef(0);
  const startTime = useRef(0);
  const dragging = useRef(false);
  const axisLocked = useRef<null | "x" | "y">(null);

  const onTouchStart = useCallback((e: React.TouchEvent) => {
    const t = e.touches[0];
    startX.current = t.clientX;
    startY.current = t.clientY;
    currentX.current = t.clientX;
    startTime.current = performance.now();
    dragging.current = true;
    axisLocked.current = null;
    if (panelRef.current) panelRef.current.style.transition = "none";
  }, []);

  const onTouchMove = useCallback(
    (e: React.TouchEvent) => {
      if (!dragging.current || !panelRef.current) return;
      const t = e.touches[0];
      const dx = t.clientX - startX.current;
      const dy = t.clientY - startY.current;

      // Lock the gesture axis once movement is decisive, so vertical
      // scrolling inside the drawer never fights the swipe gesture.
      if (axisLocked.current === null) {
        if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
        axisLocked.current = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
      }
      if (axisLocked.current === "y") return;

      currentX.current = t.clientX;
      // Only translate in the closing direction; rubber-band the other way.
      const closing = side === "left" ? Math.min(dx, 0) : Math.max(dx, 0);
      const resist = side === "left" ? Math.max(dx, 0) * 0.08 : Math.min(dx, 0) * 0.08;
      panelRef.current.style.transform = `translate3d(${closing + resist}px, 0, 0)`;
    },
    [side]
  );

  const onTouchEnd = useCallback(() => {
    if (!dragging.current || !panelRef.current) return;
    dragging.current = false;

    const panel = panelRef.current;
    const dx = currentX.current - startX.current;
    const elapsed = Math.max(1, performance.now() - startTime.current);
    const velocity = dx / elapsed; // px per ms
    const width = panel.offsetWidth || 320;

    const closedByDistance =
      side === "left" ? dx < -width * 0.35 : dx > width * 0.35;
    const closedByVelocity = side === "left" ? velocity < -0.45 : velocity > 0.45;

    panel.style.transition = "";
    panel.style.transform = "";

    if (axisLocked.current === "x" && (closedByDistance || closedByVelocity)) {
      onClose();
    }
    axisLocked.current = null;
  }, [side, onClose]);

  return { panelRef, onTouchStart, onTouchMove, onTouchEnd };
}
