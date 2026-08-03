"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";

/**
 * Desktop brand lockup — Logo Option 1 (fashion-house wordmark).
 *
 * Uses the transparent SVG header mark so it stays crisp at any size and keeps
 * the existing two-line wordmark identity (LEBAS / ZIR ZANANE) with the
 * rose-gold accent rule. The fixed width keeps the header grid column stable,
 * so the navigation/actions stay optically centered and no layout shift occurs.
 */
export default function HeaderLogo() {
  return (
    <Link
      href="/"
      aria-label="صفحه اصلی"
      className="group flex items-center cursor-pointer shrink-0"
    >
      <Image
        src="/brand/logo-header.svg"
        alt="Lebaszirzanane — لباس زیر زنانه باکیفیت"
        width={150}
        height={36}
        priority
        className="h-13 w-auto object-contain transition-opacity group-hover:opacity-80"
      />
    </Link>
  );
}
