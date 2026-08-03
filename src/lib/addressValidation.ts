import type { Address } from "@/lib/types";

/**
 * Shared address field validation.
 *
 * The add, update and (implicitly) delete endpoints all normalise and validate
 * through this module so the rules cannot drift between "create" and "edit" —
 * previously only the create route validated, and it only checked for
 * emptiness.
 */

export interface AddressInput {
  title?: unknown;
  receiver?: unknown;
  phone?: unknown;
  province?: unknown;
  city?: unknown;
  address?: unknown;
  postalCode?: unknown;
}

export type ValidatedAddressFields = Omit<Address, "id">;

export type AddressValidationResult =
  | { ok: true; value: ValidatedAddressFields }
  | { ok: false; error: string };

/** Converts Persian/Arabic-Indic digits to ASCII so numeric checks work. */
export function toEnglishDigits(value: string): string {
  return value
    .replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)));
}

const asString = (value: unknown): string =>
  typeof value === "string" ? value.trim().replace(/\s+/g, " ") : "";

/**
 * Validates and normalises one address payload.
 * Returns a Persian error message on the first failing field.
 */
export function validateAddressInput(input: AddressInput): AddressValidationResult {
  const title = asString(input.title);
  const receiver = asString(input.receiver);
  const phone = toEnglishDigits(asString(input.phone)).replace(/[^0-9]/g, "");
  const province = asString(input.province);
  const city = asString(input.city);
  const address = asString(input.address);
  const postalCode = toEnglishDigits(asString(input.postalCode)).replace(/[^0-9]/g, "");

  if (!title || !receiver || !phone || !province || !city || !address || !postalCode) {
    return { ok: false, error: "تمام فیلدهای آدرس اجباری هستند" };
  }
  if (title.length > 60) return { ok: false, error: "عنوان آدرس بیش از حد طولانی است." };
  if (receiver.length < 3 || receiver.length > 80) {
    return { ok: false, error: "نام گیرنده باید بین ۳ تا ۸۰ نویسه باشد." };
  }
  if (!/^09\d{9}$/.test(phone)) {
    return { ok: false, error: "شماره موبایل باید ۱۱ رقم و با ۰۹ شروع شود." };
  }
  if (!/^\d{10}$/.test(postalCode)) {
    return { ok: false, error: "کد پستی باید دقیقاً ۱۰ رقم باشد." };
  }
  if (province.length > 40 || city.length > 40) {
    return { ok: false, error: "نام استان یا شهر بیش از حد طولانی است." };
  }
  if (address.length < 10 || address.length > 300) {
    return { ok: false, error: "نشانی پستی باید بین ۱۰ تا ۳۰۰ نویسه باشد." };
  }

  return {
    ok: true,
    value: { title, receiver, phone, province, city, address, postalCode },
  };
}

/** Safely parses the JSON address column into a typed array. */
export function parseStoredAddresses(raw: string | null | undefined): Address[] {
  try {
    const parsed = JSON.parse(raw || "[]") as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is Address =>
        !!item && typeof item === "object" && typeof (item as Address).id === "string",
    );
  } catch {
    return [];
  }
}
