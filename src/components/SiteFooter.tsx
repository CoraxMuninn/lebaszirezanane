"use client";

import { usePathname } from "next/navigation";
import Footer from "@/components/Footer";

/**
 * Route-aware wrapper around the public site footer.
 *
 * The root layout mounts the public chrome (header / mobile chrome / footer)
 * for every route, but the admin panel (`/admin`, `/admin/products`,
 * `/admin/orders`, `/admin/*`) owns its own layout and must not show the
 * storefront footer.
 *
 * Instead of hiding an already-mounted footer with CSS (e.g. `display: none`),
 * this gate simply does not mount the `Footer` component on admin routes — it
 * returns `null`, so no footer DOM is produced there at all. On public routes
 * it renders the footer normally. Because `usePathname` resolves identically on
 * the server and the client for a given route, this introduces no hydration
 * mismatch.
 */
function isAdminRoute(pathname: string): boolean {
  return pathname === "/admin" || pathname.startsWith("/admin/");
}

export default function SiteFooter() {
  const pathname = usePathname();

  if (isAdminRoute(pathname)) {
    return null;
  }

  return <Footer />;
}
