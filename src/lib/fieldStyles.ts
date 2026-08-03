/**
 * Shared field sizing/styling contract.
 *
 * Visual state (border, background, placeholder, hover, focus, disabled,
 * read-only, error) lives in the element-level rules in `globals.css` so that
 * EVERY control — including raw `<input>`/`<select>`/`<textarea>` that never
 * imports a component — gets it automatically. This module only owns what CSS
 * cannot infer: the size step a given field should render at.
 *
 * Keeping the two concerns apart is what stops a second, competing focus
 * system from appearing: components choose a *size*, never a *state*.
 */

export type FieldSize = "compact" | "default" | "large";

/**
 * Height / padding / type-scale per size step. Values are driven by the
 * `--field-*` custom properties so the design system has one source of truth.
 *
 * - `compact` (36px): dense admin tables, toolbars, inline row editors.
 * - `default` (44px): normal forms; also the minimum comfortable touch target.
 * - `large`   (52px): high-intent customer forms — login, checkout, contact.
 */
export const FIELD_SIZE: Record<FieldSize, string> = {
  compact: "field-size-compact",
  default: "field-size-default",
  large: "field-size-large",
};

/** Multi-line controls set their own height, so only padding/type-scale apply. */
export const FIELD_SIZE_MULTILINE: Record<FieldSize, string> = {
  compact: "field-size-ml-compact",
  default: "field-size-ml-default",
  large: "field-size-ml-large",
};

/**
 * Structural classes shared by every field box. Deliberately contains no
 * colour and no focus utilities — `globals.css` owns those.
 */
export const FIELD_BASE = "field-box";
