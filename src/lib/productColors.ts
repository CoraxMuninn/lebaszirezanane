/**
 * Central product color resolver.
 *
 * Tailwind v4 exposes defaults as OKLCH, while persisted product metadata needs
 * stable portable hex values. The Tailwind entries below are the canonical
 * default 500/600 hex tokens. Fashion colors that Tailwind does not name live
 * in the explicit custom palette. No UI owns color lookup logic.
 */
const TAILWIND_PRODUCT_COLORS = {
  slate: { 500: "#64748B", 600: "#475569" },
  gray: { 500: "#6B7280", 600: "#4B5563" },
  zinc: { 500: "#71717A", 600: "#52525B" },
  neutral: { 500: "#737373", 600: "#525252" },
  stone: { 500: "#78716C", 600: "#57534E" },
  red: { 500: "#EF4444", 600: "#DC2626" },
  orange: { 500: "#F97316", 600: "#EA580C" },
  amber: { 500: "#F59E0B", 600: "#D97706" },
  yellow: { 500: "#EAB308", 600: "#CA8A04" },
  lime: { 500: "#84CC16", 600: "#65A30D" },
  green: { 500: "#22C55E", 600: "#16A34A" },
  emerald: { 500: "#10B981", 600: "#059669" },
  teal: { 500: "#14B8A6", 600: "#0D9488" },
  cyan: { 500: "#06B6D4", 600: "#0891B2" },
  sky: { 500: "#0EA5E9", 600: "#0284C7" },
  blue: { 500: "#3B82F6", 600: "#2563EB" },
  indigo: { 500: "#6366F1", 600: "#4F46E5" },
  violet: { 500: "#8B5CF6", 600: "#7C3AED" },
  purple: { 500: "#A855F7", 600: "#9333EA" },
  fuchsia: { 500: "#D946EF", 600: "#C026D3" },
  pink: { 500: "#EC4899", 600: "#DB2777" },
  rose: { 500: "#F43F5E", 600: "#E11D48" },
  black: { 500: "#000000", 600: "#000000" },
  white: { 500: "#FFFFFF", 600: "#F5F5F5" },
} as const;

/** Explicit fashion colors that do not have a direct Tailwind family key. */
const CUSTOM_PRODUCT_COLORS = {
  "dark-gray": { 500: "#374151", 600: "#1F2937" },
  "light-gray": { 500: "#D1D5DB", 600: "#9CA3AF" },
  beige: { 500: "#D6C2A1", 600: "#C2A77D" },
  cream: { 500: "#FAF8F6", 600: "#F4F0ED" },
  ivory: { 500: "#FFFFF0", 600: "#F2EFD8" },
  sage: { 500: "#9CAF88", 600: "#7F916F" },
  "sage-green": { 500: "#9CAF9C", 600: "#7F947F" },
  olive: { 500: "#808000", 600: "#666600" },
  mint: { 500: "#6EE7B7", 600: "#34D399" },
  turquoise: { 500: "#40E0D0", 600: "#2CB8AA" },
  navy: { 500: "#1E3A8A", 600: "#172554" },
  "royal-blue": { 500: "#2563EB", 600: "#1D4ED8" },
  "sky-blue": { 500: "#38BDF8", 600: "#0EA5E9" },
  lavender: { 500: "#C4B5FD", 600: "#A78BFA" },
  lilac: { 500: "#C8A2C8", 600: "#B185B1" },
  "dusty-pink": { 500: "#D8A7B1", 600: "#C58F9B" },
  magenta: { 500: "#D946EF", 600: "#C026D3" },
  burgundy: { 500: "#800020", 600: "#650018" },
  wine: { 500: "#722F37", 600: "#5A242B" },
  coral: { 500: "#FF7F50", 600: "#E96B3E" },
  peach: { 500: "#FFCBA4", 600: "#F4A875" },
  mustard: { 500: "#D4A017", 600: "#B8860B" },
  brown: { 500: "#8B5E3C", 600: "#6F472E" },
  chocolate: { 500: "#7B3F00", 600: "#5C2E00" },
  camel: { 500: "#C19A6B", 600: "#A97C50" },
  nude: { 500: "#E3BC9A", 600: "#CFA17C" },
  taupe: { 500: "#8B7D7B", 600: "#746664" },
  "rose-gold": { 500: "#B76E79", 600: "#9E5964" },
  gold: { 500: "#D4AF37", 600: "#B89225" },
  silver: { 500: "#C0C0C0", 600: "#A6A6A6" },
  champagne: { 500: "#F7E7CE", 600: "#E5CBA5" },
  bronze: { 500: "#CD7F32", 600: "#A96624" },
  pastel: { 500: "#E8E5E0", 600: "#D6D3D1" },
} as const;

type TailwindColorKey = keyof typeof TAILWIND_PRODUCT_COLORS;
type CustomColorKey = keyof typeof CUSTOM_PRODUCT_COLORS;
/**
 * A product color key is either a canonical palette name (Tailwind or custom
 * fashion palette) or a custom hex color. Hex colors are stored under a stable,
 * URL-safe `hex-<rrggbb>` key so they can round-trip through JSON storage,
 * query strings and the storefront re-resolution step without depending on
 * dynamically generated Tailwind classes.
 */
export type ProductColorKey = TailwindColorKey | CustomColorKey | `hex-${string}`;
export type ProductColorSource = "tailwind" | "custom" | "hex";

/** English and Persian input aliases resolve to one canonical internal key. */
const PRODUCT_COLOR_ALIASES: Readonly<Record<string, ProductColorKey>> = Object.freeze({
  "dark-grey": "dark-gray",
  "light-grey": "light-gray",
  grey: "gray",
  "rose-gold": "rose-gold",
  rosegold: "rose-gold",
  "royal-blue": "royal-blue",
  "sky-blue": "sky-blue",
  "dusty-pink": "dusty-pink",

  "مشکی": "black",
  "سفید": "white",
  "طوسی": "gray",
  "خاکستری": "gray",
  "خاکستری-تیره": "dark-gray",
  "طوسی-تیره": "dark-gray",
  "خاکستری-روشن": "light-gray",
  "طوسی-روشن": "light-gray",
  "بژ": "beige",
  "کرم": "cream",
  "شیری": "ivory",
  "عاجی": "ivory",
  "سبز": "green",
  "سبز-زمردی": "emerald",
  "زمردی": "emerald",
  "سبز-مریم-گلی": "sage",
  "سبز-نعنایی": "mint",
  "زیتونی": "olive",
  "فیروزه-ای": "turquoise",
  "فیروزه‌ای": "turquoise",
  "سبزآبی": "teal",
  "آبی": "blue",
  "سرمه-ای": "navy",
  "سرمه‌ای": "navy",
  "آبی-سلطنتی": "royal-blue",
  "آبی-آسمانی": "sky-blue",
  "آسمانی": "sky-blue",
  "اسطوخودوسی": "lavender",
  "بنفش": "purple",
  "یاسی": "lilac",
  "صورتی": "pink",
  "صورتی-چرک": "dusty-pink",
  "رز": "rose",
  "ارغوانی": "magenta",
  "قرمز": "red",
  "زرشکی": "burgundy",
  "شرابی": "wine",
  "نارنجی": "orange",
  "گلبهی": "coral",
  "هلویی": "peach",
  "زرد": "yellow",
  "خردلی": "mustard",
  "قهوه-ای": "brown",
  "قهوه‌ای": "brown",
  "شکلاتی": "chocolate",
  "شتری": "camel",
  "نود": "nude",
  "تاپ": "taupe",
  "رزگلد": "rose-gold",
  "رز-گلد": "rose-gold",
  "طلایی": "gold",
  "نقره-ای": "silver",
  "نقره‌ای": "silver",
  "شامپاینی": "champagne",
  "برنزی": "bronze",
});

export interface ResolvedProductColor {
  name: ProductColorKey;
  key: ProductColorKey;
  shade: 500;
  color: string;
  hoverColor: string;
  source: ProductColorSource;
}

export interface ProductColorCarrier {
  color: string;
  colorKey?: string;
  colorValue?: string;
  colorHoverValue?: string;
  colorShade?: number;
}

export const SUPPORTED_PRODUCT_COLOR_KEYS = Object.freeze([
  ...Object.keys(TAILWIND_PRODUCT_COLORS),
  ...Object.keys(CUSTOM_PRODUCT_COLORS),
] as ProductColorKey[]);

export function normalizeProductColorInput(input: string): string {
  return input
    .normalize("NFKC")
    .replace(/ي/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/[\u200c\u200d]/g, " ")
    .trim()
    .toLowerCase()
    .replace(/[\s_]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

/**
 * Custom hex color support.
 *
 * Products may define arbitrary brand colors that are not part of the named
 * Tailwind / fashion palette. These are entered as hex values (`#D9A8A0`,
 * `D9A8A0`, `#fff`, …) and are normalized to a canonical 6-digit uppercase
 * form (`#D9A8A0`) for storage and display. The persisted variant key uses a
 * URL-safe `hex-<rrggbb>` form so colors survive JSON storage, query strings
 * and the storefront re-resolution pass, and so rendering never depends on
 * dynamically generated Tailwind utility classes (which are purged in
 * production builds).
 */
const HEX_DIGITS_PATTERN = /^(?:[0-9a-f]{3}|[0-9a-f]{6})$/i;

/**
 * Normalize any accepted hex input (`#RGB`, `RGB`, `#RRGGBB`, `RRGGBB`, or the
 * canonical `hex-rrggbb` storage key) to a 6-digit uppercase `#RRGGBB` string.
 * Returns `null` when the input is not a valid hex color.
 */
export function normalizeHexColor(input: string): string | null {
  let raw = input.trim();
  if (/^hex-/i.test(raw)) raw = raw.slice(4);
  if (raw.startsWith("#")) raw = raw.slice(1);
  if (!HEX_DIGITS_PATTERN.test(raw)) return null;
  if (raw.length === 3) {
    raw = raw
      .split("")
      .map((digit) => digit + digit)
      .join("");
  }
  return `#${raw.toUpperCase()}`;
}

/** True when the input can be interpreted as a valid hex color. */
export function isValidHexColor(input: string): boolean {
  return normalizeHexColor(input) !== null;
}

/**
 * Mix a normalized hex color toward black (negative percent) or white
 * (positive percent). Used to derive a subtle, deterministic hover shade for
 * custom hex colors, mirroring the named palette's 500 → 600 hover behaviour.
 */
export function shadeHexColor(hex: string, percent: number): string {
  const normalized = normalizeHexColor(hex);
  if (!normalized) return hex;
  const value = Number.parseInt(normalized.slice(1), 16);
  const target = percent < 0 ? 0 : 255;
  const ratio = Math.min(Math.abs(percent), 100) / 100;
  const mix = (channel: number) =>
    Math.round(channel + (target - channel) * ratio)
      .toString(16)
      .padStart(2, "0");
  const r = (value >> 16) & 0xff;
  const g = (value >> 8) & 0xff;
  const b = value & 0xff;
  return `#${mix(r)}${mix(g)}${mix(b)}`.toUpperCase();
}

/** Resolve a hex color input to the shared resolved-color shape. */
export function resolveHexColor(input: string): ResolvedProductColor | null {
  const normalized = normalizeHexColor(input);
  if (!normalized) return null;
  const key = `hex-${normalized.slice(1).toLowerCase()}` as ProductColorKey;
  return {
    name: key,
    key,
    shade: 500,
    color: normalized,
    hoverColor: shadeHexColor(normalized, -12),
    source: "hex",
  };
}

function hasOwnKey<T extends object>(object: T, key: PropertyKey): key is keyof T {
  return Object.prototype.hasOwnProperty.call(object, key);
}

export function resolveProductColor(input: string): ResolvedProductColor | null {
  const normalized = normalizeProductColorInput(input);
  const canonical = PRODUCT_COLOR_ALIASES[normalized] ?? normalized;

  if (hasOwnKey(TAILWIND_PRODUCT_COLORS, canonical)) {
    const color = TAILWIND_PRODUCT_COLORS[canonical];
    return {
      name: canonical,
      key: canonical,
      shade: 500,
      color: color[500],
      hoverColor: color[600],
      source: "tailwind",
    };
  }

  if (hasOwnKey(CUSTOM_PRODUCT_COLORS, canonical)) {
    const color = CUSTOM_PRODUCT_COLORS[canonical];
    return {
      name: canonical,
      key: canonical,
      shade: 500,
      color: color[500],
      hoverColor: color[600],
      source: "custom",
    };
  }

  // Fallback: custom hex colors (`#D9A8A0`, `D9A8A0`, `#fff`, or the canonical
  // `hex-rrggbb` storage key). Named palette entries always win above so that
  // existing Tailwind / fashion colors keep their canonical behaviour.
  const hexColor = resolveHexColor(normalized);
  if (hexColor) {
    return hexColor;
  }

  return null;
}

/** Resolve both enriched and legacy variant records from the canonical key. */
export function resolveProductVariantColor(
  variant: ProductColorCarrier,
): ResolvedProductColor | null {
  return resolveProductColor(variant.colorKey ?? variant.color);
}

export function toStoredProductColor(resolved: ResolvedProductColor) {
  return {
    color: resolved.key,
    colorKey: resolved.key,
    colorValue: resolved.color,
    colorHoverValue: resolved.hoverColor,
    colorShade: resolved.shade,
  };
}
