import { z } from "zod";

/**
 * Validation schema for a review submission.
 *
 * Rules (mirrors the business requirements):
 *  - rating: integer 1-5 (coerced so both number and string inputs validate)
 *  - title:  optional, trimmed, max 120 chars (empty -> null)
 *  - comment: required, trimmed, 3-1000 chars (whitespace-only is rejected)
 */
export const reviewInputSchema = z.object({
  rating: z.coerce
    .number()
    .int("امتیاز باید عدد صحیح باشد.")
    .min(1, "امتیاز باید حداقل ۱ باشد.")
    .max(5, "امتیاز نمی‌تواند بیشتر از ۵ باشد."),
  title: z
    .string()
    .trim()
    .max(120, "عنوان نباید بیشتر از ۱۲۰ کاراکتر باشد.")
    .optional()
    .transform((value) => (value && value.length > 0 ? value : null)),
  comment: z
    .string()
    .trim()
    .min(3, "نظر باید حداقل ۳ کاراکتر باشد.")
    .max(1000, "نظر نباید بیشتر از ۱۰۰۰ کاراکتر باشد."),
});

export type ReviewInputParsed = z.infer<typeof reviewInputSchema>;

export type ReviewFieldErrors = Partial<
  Record<"rating" | "title" | "comment", string>
>;

/**
 * Convert a ZodError into a flat, field-keyed map of Persian error messages.
 */
export function toFieldErrors(error: unknown): ReviewFieldErrors {
  const issues: Array<{ path: (string | number)[]; message: string }> =
    (error as { issues?: typeof issues })?.issues ??
    (error as { errors?: typeof issues })?.errors ??
    [];

  const fieldErrors: ReviewFieldErrors = {};
  for (const issue of issues) {
    const key = issue.path[0];
    if (
      (key === "rating" || key === "title" || key === "comment") &&
      !fieldErrors[key]
    ) {
      fieldErrors[key] = issue.message;
    }
  }
  return fieldErrors;
}
