import * as React from "react";

import { cn } from "@/lib/utils";
import { FIELD_BASE, FIELD_SIZE, type FieldSize } from "@/lib/fieldStyles";

/**
 * Styled native `<select>`.
 *
 * The app uses two kinds of select and both are legitimate:
 *
 * - Radix `Select` (`ui/select.tsx`) where a rich, searchable/scrollable popup
 *   with custom item rendering is wanted (shop filters).
 * - This native element for dense admin forms, where the OS picker is faster,
 *   works better on mobile, and submits with the form for free.
 *
 * Rather than force one into the other, both are given the same visual
 * language. The caret, the removal of OS chrome and all state colours come
 * from the element-level `select` rules in `globals.css`; this component only
 * adds the shared box + size step.
 */
interface NativeSelectProps extends Omit<React.ComponentProps<"select">, "size"> {
  /** Size step. Defaults to `default`. */
  size?: FieldSize;
}

const NativeSelect = React.forwardRef<HTMLSelectElement, NativeSelectProps>(
  ({ className, size = "default", children, ...props }, ref) => (
    <select
      ref={ref}
      data-slot="native-select"
      className={cn(FIELD_BASE, FIELD_SIZE[size], "cursor-pointer", className)}
      {...props}
    >
      {children}
    </select>
  ),
);
NativeSelect.displayName = "NativeSelect";

export { NativeSelect };
export type { NativeSelectProps };
