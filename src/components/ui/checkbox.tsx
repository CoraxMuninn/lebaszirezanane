"use client"

import * as React from "react"
import * as CheckboxPrimitive from "@radix-ui/react-checkbox"

import { cn } from "@/lib/utils"
import { CheckIcon } from "lucide-react"

const Checkbox = React.forwardRef<
  React.ElementRef<typeof CheckboxPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof CheckboxPrimitive.Root>
>(({ className, ...props }, ref) => (
  <CheckboxPrimitive.Root
    ref={ref}
    data-slot="checkbox"
    className={cn(
      "peer relative flex size-[18px] shrink-0 items-center justify-center rounded-[var(--field-radius)] border border-[var(--field-border)] bg-white outline-none transition-[background-color,border-color,box-shadow] duration-150 hover:border-[var(--field-border-hover)] focus-visible:border-[var(--field-focus-border)] focus-visible:ring-2 focus-visible:ring-[var(--field-focus-ring)] focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:border-[var(--field-border)] disabled:bg-[var(--field-disabled-bg)] aria-invalid:border-[var(--field-error)] data-[state=checked]:border-[#B97970] data-[state=checked]:bg-[#B97970] data-[state=checked]:text-white motion-reduce:transition-none",
      className
    )}
    {...props}
  >
    <CheckboxPrimitive.Indicator
      data-slot="checkbox-indicator"
      className="grid place-content-center text-current transition-none [&>svg]:size-3.5"
    >
      <CheckIcon className="size-3.5" />
    </CheckboxPrimitive.Indicator>
  </CheckboxPrimitive.Root>
))
Checkbox.displayName = CheckboxPrimitive.Root.displayName

export { Checkbox }
