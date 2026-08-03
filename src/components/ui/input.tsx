import * as React from "react";

import { cn } from "@/lib/utils";
import { FIELD_BASE, FIELD_SIZE, type FieldSize } from "@/lib/fieldStyles";

/**
 * shadcn `Input`, adapted to this project.
 *
 * Deliberate deviations from the file the CLI generated:
 *
 * 1. It renders a native `<input>` instead of `@base-ui/react/input`. The
 *    generated component pulled in `@base-ui/react`, which is not a dependency
 *    of this project (every other primitive here is Radix-based), and adding it
 *    just for a text field would be an unnecessary dependency. The native
 *    element is API-compatible, so every prop — `value`, `defaultValue`,
 *    `onChange`, `onBlur`, `onFocus`, `name`, `type`, `placeholder`, `disabled`,
 *    `required`, `autoComplete`, `inputMode`, `pattern`, `maxLength`, `aria-*`
 *    and `ref` — passes straight through.
 *
 * 2. Sizing comes from the shared three-step scale (`compact` / `default` /
 *    `large`) rather than one arbitrary height.
 *
 * Colour and state styling (border, fill, placeholder, hover, focus, disabled,
 * read-only, error) are intentionally NOT declared here. The element-level
 * rules in `globals.css` own them for every control in the app, so this
 * component must not re-introduce a competing `focus:*` utility.
 */
interface InputProps extends Omit<React.ComponentProps<"input">, "size"> {
  /** Size step. Defaults to `default` (44px). */
  size?: FieldSize;
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, size = "default", ...props }, ref) => (
    <input
      ref={ref}
      type={type}
      data-slot="input"
      className={cn(
        FIELD_BASE,
        FIELD_SIZE[size],
        "file:inline-flex file:border-0 file:bg-transparent file:text-xs file:font-medium file:text-foreground",
        className,
      )}
      {...props}
    />
  ),
);
Input.displayName = "Input";

export { Input };
export type { InputProps };
