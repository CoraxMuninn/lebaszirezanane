"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import MobileHeader from "./MobileHeader";
import BottomNav from "./BottomNav";
import CartDrawer from "./CartDrawer";
import MobileMenuDrawer, { type CategoryNode } from "./MobileMenuDrawer";

/**
 * Mobile chrome orchestrator: owns the drawer state, lazily loads the
 * category tree (only the first time the menu opens), locks body scroll while
 * a drawer is open, and closes drawers on Escape.
 * Everything inside is `md:hidden`, so desktop stays untouched.
 */
export default function MobileChrome() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [categories, setCategories] = useState<CategoryNode[]>([]);
  const categoriesLoaded = useRef(false);

  const anyOpen = menuOpen || cartOpen;

  const openMenu = useCallback(() => {
    setCartOpen(false);
    setMenuOpen(true);
    // Lazy, one-time category fetch — avoids duplicating the desktop
    // header's request on every mobile pageview.
    if (!categoriesLoaded.current) {
      categoriesLoaded.current = true;
      fetch("/api/categories")
        .then((res) => (res.ok ? res.json() : []))
        .then((data) => setCategories(Array.isArray(data) ? data : []))
        .catch((err) => {
          categoriesLoaded.current = false;
          console.error("Failed to load mobile menu categories:", err);
        });
    }
  }, []);

  const openCart = useCallback(() => {
    setMenuOpen(false);
    setCartOpen(true);
  }, []);

  const closeAll = useCallback(() => {
    setMenuOpen(false);
    setCartOpen(false);
  }, []);

  // Body scroll lock while a drawer is open.
  useEffect(() => {
    if (!anyOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [anyOpen]);

  // Escape closes any open drawer.
  useEffect(() => {
    if (!anyOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeAll();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [anyOpen, closeAll]);

  return (
    <>
      <MobileHeader onOpenMenu={openMenu} pinned={anyOpen} />
      <BottomNav onOpenCart={openCart} />
      <CartDrawer open={cartOpen} onClose={closeAll} />
      <MobileMenuDrawer open={menuOpen} onClose={closeAll} categories={categories} />
    </>
  );
}
