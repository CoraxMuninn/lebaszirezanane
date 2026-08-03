import * as React from "react";

import { cn } from "@/lib/utils";
import { FIELD_BASE, FIELD_SIZE_MULTILINE, type FieldSize } from "@/lib/fieldStyles";

/**
 * Multi-line counterpart to `Input`, sharing the same size scale and the same
 * globally-owned state styling. Height is caller-controlled via `rows`, so the
 * size step only sets padding and type scale.
 */
interface TextareaProps extends React.ComponentProps<"textarea"> {
  /** Size step. Defaults to `default`. */
  fieldSize?: FieldSize;
}

const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, fieldSize = "default", rows = 3, ...props }, ref) => (
    <textarea
      ref={ref}
      rows={rows}
      data-slot="textarea"
      className={cn(FIELD_BASE, FIELD_SIZE_MULTILINE[fieldSize], "resize-y leading-6", className)}
      {...props}
    />
  ),
);
Textarea.displayName = "Textarea";

export { Textarea };
export type { TextareaProps };
