"use client";

import { Toaster as SonnerToaster } from "sonner";

/**
 * Project-wide toast host.
 *
 * Themed to the brand's rose-gold luxe palette (see the `[data-sonner-toaster]`
 * overrides in globals.css) and set to RTL to match the rest of the app.
 * All notifications across the project are surfaced through Sonner so we get a
 * single, consistent, professional system instead of one-off `alert()` calls.
 */
export function Toaster() {
  return (
    <SonnerToaster
      position="top-center"
      dir="rtl"
      richColors
      closeButton
      visibleToasts={4}
      toastOptions={{
        classNames: {
          toast: "sharp-corners font-light",
          title: "font-light",
          description: "font-light",
          actionButton: "sharp-corners",
          cancelButton: "sharp-corners",
        },
      }}
    />
  );
}
