"use client";

import * as React from "react";
import { AlertCircle } from "lucide-react";

import { cn } from "@/lib/utils";

/**
 * Unified label / helper / error scaffolding for a single form control.
 *
 * Accessibility contract (this is the reason the component exists — hand-rolled
 * label markup across the app was inconsistent about all four points):
 *
 * 1. The label is a real `<label htmlFor>` bound to the control's id, so
 *    clicking it focuses the field and screen readers announce the pair.
 * 2. Errors are wired via `aria-describedby` AND `aria-invalid`, so the state
 *    is exposed programmatically rather than only as a red border.
 * 3. The error text is prefixed with an icon and carries `role="alert"`, so it
 *    is announced on appearance and is not communicated by colour alone
 *    (WCAG SC 1.4.1 Use of Color).
 * 4. The required marker is `aria-hidden` with the real signal carried by the
 *    control's own `required` attribute, so "*" is never read as "star".
 *
 * Children receive the wiring through a render prop, keeping the component
 * agnostic about which control it wraps (Input, Textarea, NativeSelect, Radix
 * Select, or a bespoke control).
 */
interface FormFieldProps {
  id: string;
  label: React.ReactNode;
  required?: boolean;
  helper?: React.ReactNode;
  error?: string | null;
  success?: React.ReactNode;
  className?: string;
  children: (fieldProps: {
    id: string;
    "aria-invalid": boolean | undefined;
    "aria-describedby": string | undefined;
    "aria-required": boolean | undefined;
  }) => React.ReactNode;
}

export function FormField({
  id,
  label,
  required,
  helper,
  error,
  success,
  className,
  children,
}: FormFieldProps) {
  const helperId = helper ? `${id}-helper` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [errorId, helperId].filter(Boolean).join(" ") || undefined;

  return (
    <div className={cn("space-y-0", className)}>
      <label htmlFor={id} className="field-label">
        {label}
        {required && (
          <span className="field-required" aria-hidden="true">
            *
          </span>
        )}
      </label>

      {children({
        id,
        "aria-invalid": error ? true : undefined,
        "aria-describedby": describedBy,
        "aria-required": required || undefined,
      })}

      {error && (
        <p id={errorId} role="alert" className="field-error">
          <AlertCircle size={12} className="mt-0.5 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </p>
      )}
      {!error && helper && (
        <p id={helperId} className="field-helper">
          {helper}
        </p>
      )}
      {!error && success && <p className="field-success">{success}</p>}
    </div>
  );
}
