"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

interface CategoryNode {
  id: string;
  name: string;
  slug: string;
  parentId: string | null;
  children?: CategoryNode[];
}

/**
 * Desktop primary navigation (center column of the header grid).
 *
 * The markup, spacing, routes, active states and the shop mega-menu behavior
 * are intentionally identical to the previous inline implementation — this
 * component only isolates them so that cart/wishlist/session updates in the
 * action cluster no longer re-render the navigation (and vice versa).
 */
export default function HeaderNav() {
  const [categories, setCategories] = useState<CategoryNode[]>([]);
  const [shopMegaOpen, setShopMegaOpen] = useState(false);

  const pathname = usePathname();

  // Fetch categories live from database
  useEffect(() => {
    const fetchCats = async () => {
      try {
        const res = await fetch("/api/categories");
        if (res.ok) {
          const data = await res.json();
          setCategories(data);
        }
      } catch (err) {
        console.error("Failed to load header categories:", err);
      }
    };
    fetchCats();
  }, []);

  return (
    <nav className="hidden md:flex items-center gap-8 text-s font-semibold tracking-wider text-[#1A1A1A]">
      <Link
        href="/"
        className={`relative py-2 nav-underline hover:text-rose-300 transition-colors ${
          pathname === "/" ? "text-rose-400 font-bold" : ""
        }`}
      >
        خانه
        {pathname === "/" && (
          <span className="absolute bottom-0 right-0 left-0 h-[1.5px] bg-[#D9A8A0] sharp-corners"></span>
        )}
      </Link>

      {/* Shop Trigger */}
      <div
        className="relative py-4"
        onMouseEnter={() => setShopMegaOpen(true)}
        onMouseLeave={() => setShopMegaOpen(false)}
      >
        <Link
          href="/shop"
          className={`hover:text-rose-300 transition-colors flex items-center gap-1.5 ${
            pathname.startsWith("/shop") ? "text-rose-400 font-bold" : ""
          }`}
        >
          فروشگاه
        </Link>

        {/* Shop Mega Menu */}
        {shopMegaOpen && categories.length > 0 && (
          <div className="absolute right-1/2 translate-x-1/2 top-full w-[80vw] max-w-4xl bg-white text-[#1A1A1A] shadow-xl border border-[#ECE7E3] p-8 grid grid-cols-4 gap-6 sharp-corners fade-in z-50">
            {categories.map((parent) => (
              <div key={parent.id} className="text-right space-y-3">
                <Link
                  href={`/shop?category=${parent.slug}`}
                  className="font-medium text-s tracking-wider text-[#1A1A1A] hover:text-rose-300 transition-colors block pb-2 border-b border-[#ECE7E3]"
                >
                  {parent.name}
                </Link>
                {parent.children && parent.children.length > 0 && (
                  <div className="space-y-2 flex flex-col">
                    {parent.children.map((child) => (
                      <Link
                        key={child.id}
                        href={`/shop?category=${child.slug}`}
                        className="text-[14px] text-[#484848] hover:text-rose-300 transition-colors font-extralight"
                      >
                        {child.name}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Categories */}
      <Link
        href="/blog"
        className={`relative py-2 nav-underline hover:text-rose-300 transition-colors ${
          pathname === "/blog" ? "text-rose-400 font-bold" : ""
        }`}
      >
        مقالات
        {pathname === "/blog" && (
          <span className="absolute bottom-0 right-0 left-0 h-[1.5px] bg-[#D9A8A0] sharp-corners"></span>
        )}
      </Link>

      <Link
        href="/about"
        className={`relative py-2 nav-underline hover:text-rose-300 transition-colors ${
          pathname === "/about" ? "text-rose-400 font-bold" : ""
        }`}
      >
        درباره ما
        {pathname === "/about" && (
          <span className="absolute bottom-0 right-0 left-0 h-[1.5px] bg-[#D9A8A0] sharp-corners"></span>
        )}
      </Link>
      <Link
        href="/contact"
        className={`relative py-2 nav-underline hover:text-rose-300 transition-colors ${
          pathname === "/contact" ? "text-rose-400 font-bold" : ""
        }`}
      >
        تماس با ما
        {pathname === "/contact" && (
          <span className="absolute bottom-0 right-0 left-0 h-[1.5px] bg-[#D9A8A0] sharp-corners"></span>
        )}
      </Link>
    </nav>
  );
}
