/**
 * Persian number & money formatting.
 *
 * `Number.toLocaleString("fa-IR")` groups thousands with U+066C ARABIC
 * THOUSANDS SEPARATOR (٬). That separator is *designed* as a raised mark, and
 * most Latin-first fallback stacks (Georgia, Times, system-ui on several
 * platforms) either lack the glyph entirely or draw it high above the
 * baseline. Either way it renders as a small mark floating above the digits,
 * visually detached from the number — the misalignment originally reported on
 * the product price.
 *
 * Persian storefronts (Digikala, Snapp!, Zarinpal) universally group with a
 * plain Arabic comma (U+060C), which every font draws on the baseline. These
 * helpers produce that: correct Persian numerals, reliable grouping, and no
 * dependency on a webfont having loaded.
 *
 * Pair with the `.price-fa` utility class (tabular figures) wherever amounts
 * are stacked or compared, so digits of different lengths stay aligned.
 *
 * NOTE: these are *presentation only*. No caller should use them for
 * calculation, parsing or persistence.
 */

/** ARABIC THOUSANDS SEPARATOR emitted by the `fa-IR` locale. */
const ARABIC_THOUSANDS_SEPARATOR = "\u066C";
/** ARABIC COMMA — baseline-safe in every font stack. */
const ARABIC_COMMA = ",";

/** Swaps the raised locale separator for the baseline comma. */
function toBaselineSeparator(formatted: string): string {
  return formatted.split(ARABIC_THOUSANDS_SEPARATOR).join(ARABIC_COMMA);
}

/**
 * Formats a monetary amount with Persian digits and a baseline-safe separator.
 * Non-finite input formats as ۰ so the UI can never print `NaN`.
 *
 * Renders the number only — callers append the «تومان» label themselves so it
 * can be styled (size/weight) independently of the amount.
 */
export function formatToman(value: number): string {
  const safe = Number.isFinite(value) ? value : 0;
  return toBaselineSeparator(safe.toLocaleString("fa-IR"));
}

/**
 * Formats a non-monetary count (stock, order lines, results…) with the same
 * baseline-safe grouping. Any Persian number ≥ ۱۰۰۰ hits the identical
 * separator problem, so counts need the same treatment as prices.
 */
export function formatCount(
  value: number,
  options?: Intl.NumberFormatOptions,
): string {
  const safe = Number.isFinite(value) ? value : 0;
  return toBaselineSeparator(safe.toLocaleString("fa-IR", options));
}
