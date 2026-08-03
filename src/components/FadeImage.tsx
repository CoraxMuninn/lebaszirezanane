"use client";

import Image, { type ImageProps } from "next/image";
import { cn } from "@/lib/utils";

/**
 * next/image with a CSS-only entrance. Unlike an event-toggled opacity class,
 * the animation always settles at full opacity—even when an image was cached,
 * loaded before hydration, or its parent context re-renders.
 */
export default function FadeImage({ className, alt, ...props }: ImageProps) {
  return (
    <Image
      {...props}
      alt={alt ?? ""}
      className={cn("fade-image-enter", className)}
    />
  );
}
