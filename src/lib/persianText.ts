/** Client/server-safe Persian text normalization for search and ranking. */
export function normalizePersianText(value: string): string {
  return value
    .normalize("NFKC")
    .replace(/[يى]/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/[\u200c\u200d]/g, " ")
    .replace(/[ًٌٍَُِّْ]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .toLocaleLowerCase("fa");
}

/** Query spellings that cover common Persian/Arabic keyboard variants. */
export function getPersianSearchVariants(value: string): string[] {
  const raw = value.trim();
  const normalized = normalizePersianText(raw);
  const arabicKeyboard = normalized.replace(/ی/g, "ي").replace(/ک/g, "ك");
  return [...new Set([raw, normalized, arabicKeyboard].filter((item) => item.length >= 2))];
}

export function rankPersianSearchMatch(
  query: string,
  fields: { title: string; category?: string; summary?: string },
): number {
  const normalizedQuery = normalizePersianText(query);
  const title = normalizePersianText(fields.title);
  const category = normalizePersianText(fields.category ?? "");
  const summary = normalizePersianText(fields.summary ?? "");
  if (title === normalizedQuery) return 100;
  if (title.startsWith(normalizedQuery)) return 80;
  if (title.includes(normalizedQuery)) return 60;
  if (category.includes(normalizedQuery)) return 40;
  if (summary.includes(normalizedQuery)) return 20;
  return 0;
}
