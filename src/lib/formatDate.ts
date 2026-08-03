/**
 * Iran-timezone date & time formatting.
 *
 * The whole application stores timestamps as UTC instants and displays them to
 * a Persian audience, so every "when" must be rendered in Iran local time
 * (Asia/Tehran, UTC+3:30 standard / UTC+4:30 with DST). By default the JS
 * `Date.prototype.toLocale*` methods format in whatever timezone the browser or
 * server happens to run in, which produces confusing hour/date offsets. These
 * helpers pin the timezone so a timestamp is always shown as Iran local time,
 * regardless of where the process runs.
 *
 * The calendar remains Gregorian (converting to the Jalali/Persian calendar is
 * intentionally out of scope). `fa-IR` is used only for Persian digit/locale
 * presentation of the Gregorian date.
 *
 * These are presentation-only helpers. They never alter stored values — the
 * database keeps UTC/ISO instants — so they are safe to use in both client and
 * server components.
 */

export const IRAN_TIME_ZONE = "Asia/Tehran";

type DateLike = Date | string | number | null | undefined;

/** Coerce a date-like value to a `Date`, or `null` when invalid. */
function toDate(value: DateLike): Date | null {
  if (value === null || value === undefined || value === "") return null;
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

/**
 * Formats a date (no time) in Iran local time with Persian locale/digits.
 * Falls back to an empty string for invalid input.
 */
export function formatIranDate(
  value: DateLike,
  options: Intl.DateTimeFormatOptions = {
    year: "numeric",
    month: "long",
    day: "numeric",
  },
): string {
  const date = toDate(value);
  if (!date) return "";
  try {
    return date.toLocaleDateString("fa-IR", { ...options, timeZone: IRAN_TIME_ZONE });
  } catch {
    return "";
  }
}

/**
 * Formats a date **and** time in Iran local time with Persian locale/digits.
 * Falls back to an empty string for invalid input.
 */
export function formatIranDateTime(
  value: DateLike,
  options: Intl.DateTimeFormatOptions = {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  },
): string {
  const date = toDate(value);
  if (!date) return "";
  try {
    return date.toLocaleString("fa-IR", { ...options, timeZone: IRAN_TIME_ZONE });
  } catch {
    return "";
  }
}
