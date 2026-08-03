import sanitizeHtml from "sanitize-html";

/**
 * Convert HTML to plain readable text.
 * Removes all HTML tags safely, decodes basic entities,
 * and normalizes whitespace.
 */
export function htmlToPlainText(html: string): string {
  // First sanitize to remove any unsafe tags (though we mainly want text)
  const cleaned = sanitizeHtml(html, {
    allowedTags: [],
    allowedAttributes: {},
    disallowedTagsMode: "discard",
  });

  // Decode common HTML entities
  const decoded = cleaned
    .replace(/&nbsp;/gi, " ")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/&apos;/gi, "'");

  // Normalize whitespace: collapse multiple spaces/newlines/tabs to single space
  const normalized = decoded.replace(/\s+/gu, " ").trim();

  return normalized;
}

/**
 * Truncate text to approximately `maxLength` characters (for Persian text,
 * this aligns well with visual width). Adds ellipsis (`…`) when truncated.
 * Tries to break at a word boundary when possible.
 */
export function truncateText(text: string, maxLength: number = 60): string {
  if (text.length <= maxLength) return text;

  // Try to truncate at a sensible word boundary (space or common Persian separator)
  const truncated = text.slice(0, maxLength);
  const lastSpaceIndex = truncated.lastIndexOf(" ");
  const cutIndex = lastSpaceIndex > maxLength * 0.6 ? lastSpaceIndex : maxLength;

  const result = text.slice(0, cutIndex).trim();
  return result + (result.length < text.length ? " …" : "");
}

/**
 * Convert rich HTML product description into a short plain-text preview.
 */
export function getShortDescription(html: string, maxLength: number = 60): string {
  const plain = htmlToPlainText(html);
  if (!plain) return "";
  return truncateText(plain, maxLength);
}

/**
 * Truncate rich HTML product description at a clean Persian word/sentence boundary
 * for SEO meta descriptions, without cutting words in half or including HTML tags.
 */
export function getCleanMetaDescription(html: string, maxLength: number = 155): string {
  const plain = htmlToPlainText(html);
  if (!plain) return "خرید اینترنتی لباس زیر زنانه باکیفیت؛ تضمین اصالت کالا، سایزبندی دقیق و ارسال کاملاً محرمانه.";
  if (plain.length <= maxLength) return plain;

  const sentenceEnd = Math.max(
    plain.lastIndexOf(".", maxLength),
    plain.lastIndexOf("؛", maxLength),
    plain.lastIndexOf("!", maxLength),
  );
  if (sentenceEnd > maxLength * 0.6) {
    return plain.slice(0, sentenceEnd + 1).trim();
  }

  const lastSpace = plain.lastIndexOf(" ", maxLength);
  const cutIndex = lastSpace > maxLength * 0.6 ? lastSpace : maxLength;
  const result = plain.slice(0, cutIndex).trim();
  return result + (result.endsWith(".") ? "" : "…");
}
