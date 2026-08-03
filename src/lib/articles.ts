import sanitizeHtml from "sanitize-html";
import { z } from "zod";

const optionalText = (maxLength: number) =>
  z
    .string()
    .trim()
    .max(maxLength)
    .transform((value) => value || null);

function isHttpUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

const optionalUrl = z
  .string()
  .trim()
  .max(500)
  .refine((value) => !value || isHttpUrl(value), "نشانی Canonical معتبر نیست.")
  .transform((value) => value || null);

const imageUrl = z
  .string()
  .trim()
  .min(1, "تصویر شاخص مقاله الزامی است.")
  .max(2_000)
  .refine(
    (value) => value.startsWith("/") || isHttpUrl(value),
    "نشانی تصویر شاخص معتبر نیست.",
  );

const allowedColor = [
  /^#[0-9a-f]{3,8}$/i,
  /^rgba?\([\d\s.,%]+\)$/i,
  /^hsla?\([\d\s.,%]+\)$/i,
  /^[a-z]+$/i,
];
const allowedTextAlignment = [/^(left|right|center|justify)$/i];
const textAlignmentStyle = { "text-align": allowedTextAlignment };

/**
 * Sanitize editor output at the trust boundary. The allow-list mirrors the
 * semantic features exposed by ArticleEditor and rejects scripts, event
 * handlers, embedded frames, data URLs and arbitrary CSS.
 */
export function sanitizeArticleHtml(html: string): string {
  return sanitizeHtml(html, {
    allowedTags: [
      "h1",
      "h2",
      "h3",
      "h4",
      "h5",
      "h6",
      "p",
      "br",
      "strong",
      "b",
      "em",
      "i",
      "u",
      "s",
      "strike",
      "span",
      "mark",
      "blockquote",
      "pre",
      "code",
      "ul",
      "ol",
      "li",
      "hr",
      "a",
      "img",
      "table",
      "thead",
      "tbody",
      "tfoot",
      "tr",
      "th",
      "td",
    ],
    allowedAttributes: {
      a: ["href", "target", "rel", "title"],
      img: ["src", "alt", "title", "width", "height", "loading"],
      p: ["style"],
      h1: ["id", "style"],
      h2: ["id", "style"],
      h3: ["id", "style"],
      h4: ["id", "style"],
      h5: ["id", "style"],
      h6: ["id", "style"],
      blockquote: ["style"],
      span: ["style"],
      mark: ["style", "data-color"],
      th: ["colspan", "rowspan", "colwidth"],
      td: ["colspan", "rowspan", "colwidth"],
    },
    allowedStyles: {
      p: textAlignmentStyle,
      h1: textAlignmentStyle,
      h2: textAlignmentStyle,
      h3: textAlignmentStyle,
      h4: textAlignmentStyle,
      h5: textAlignmentStyle,
      h6: textAlignmentStyle,
      blockquote: textAlignmentStyle,
      span: { color: allowedColor },
      mark: {
        "background-color": allowedColor,
        color: allowedColor,
      },
    },
    allowedSchemes: ["http", "https", "mailto", "tel"],
    allowedSchemesByTag: {
      img: ["http", "https"],
    },
    allowProtocolRelative: false,
    enforceHtmlBoundary: true,
    transformTags: {
      a: (tagName, attributes) => {
        const safeAttributes = { ...attributes };
        delete safeAttributes.target;
        delete safeAttributes.rel;
        const isExternal = /^https?:\/\//i.test(safeAttributes.href ?? "");
        return {
          tagName,
          attribs: {
            ...safeAttributes,
            ...(isExternal ? { target: "_blank", rel: "noopener noreferrer nofollow" } : {}),
          },
        };
      },
      img: (tagName, attributes) => ({
        tagName,
        attribs: { ...attributes, loading: "lazy" },
      }),
    },
    exclusiveFilter: (frame) => frame.tag === "img" && !frame.attribs.src,
  });
}

function hasMeaningfulContent(html: string): boolean {
  if (/<img\b|<table\b|<hr\b/i.test(html)) return true;
  const text = sanitizeHtml(html, { allowedTags: [], allowedAttributes: {} })
    .replace(/&nbsp;|\s/gu, "")
    .trim();
  return text.length > 0;
}

export interface ArticleHeadingValidation {
  valid: boolean;
  error: string | null;
  levels: number[];
}

/**
 * Validate body headings against the implicit article-title H1. A body H1 is
 * permitted, but only once and only as the first body heading; public rendering
 * then avoids emitting a second H1 for the separate visual title.
 */
export function validateArticleHeadingHierarchy(html: string): ArticleHeadingValidation {
  const levels = Array.from(html.matchAll(/<h([1-6])\b/gi), (match) => Number(match[1]));
  const h1Count = levels.filter((level) => level === 1).length;
  if (h1Count > 1) {
    return { valid: false, error: "در محتوای هر مقاله فقط یک عنوان H1 مجاز است.", levels };
  }
  if (h1Count === 1 && levels[0] !== 1) {
    return { valid: false, error: "عنوان H1 باید نخستین عنوان داخل محتوای مقاله باشد.", levels };
  }

  let previousLevel = 1;
  for (const [index, level] of levels.entries()) {
    if (index === 0 && level === 1) {
      previousLevel = 1;
      continue;
    }
    if (level === 1) {
      return { valid: false, error: "عنوان H1 فقط در ابتدای ساختار مقاله مجاز است.", levels };
    }
    if (level > previousLevel + 1) {
      return {
        valid: false,
        error: `پرش مستقیم از H${previousLevel} به H${level} مجاز نیست.`,
        levels,
      };
    }
    previousLevel = level;
  }
  return { valid: true, error: null, levels };
}

const articleContent = z
  .string()
  .trim()
  .min(1, "محتوای مقاله الزامی است.")
  .max(500_000, "محتوای مقاله بیش از حد طولانی است.")
  .transform(sanitizeArticleHtml)
  .refine(hasMeaningfulContent, "محتوای مقاله نمی‌تواند خالی باشد.")
  .superRefine((html, context) => {
    const hierarchy = validateArticleHeadingHierarchy(html);
    if (!hierarchy.valid) {
      context.addIssue({ code: "custom", message: hierarchy.error ?? "ساختار عنوان‌ها معتبر نیست." });
    }
  });

export const articleInputSchema = z.object({
  title: z.string().trim().min(3).max(180),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .min(3)
    .max(160)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "اسلاگ باید فقط شامل حروف انگلیسی کوچک، عدد و خط تیره باشد."),
  excerpt: z.string().trim().min(10).max(500),
  content: articleContent,
  featuredImage: imageUrl,
  categoryId: z.uuid("دسته‌بندی مقاله معتبر نیست."),
  metaTitle: optionalText(70),
  metaDescription: optionalText(170),
  canonicalUrl: optionalUrl,
  indexStatus: z.boolean(),
  publishStatus: z.enum(["Draft", "Published", "Scheduled"]),
});

export type ArticleInput = z.infer<typeof articleInputSchema>;

export interface ArticleHeading {
  level: number;
  id: string;
  text: string;
}

function decodeHtmlEntities(value: string): string {
  const namedEntities: Record<string, string> = {
    amp: "&",
    apos: "'",
    gt: ">",
    lt: "<",
    nbsp: " ",
    quot: '"',
  };

  return value.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (entity, code: string) => {
    if (code.startsWith("#x")) return String.fromCodePoint(Number.parseInt(code.slice(2), 16));
    if (code.startsWith("#")) return String.fromCodePoint(Number.parseInt(code.slice(1), 10));
    return namedEntities[code.toLowerCase()] ?? entity;
  });
}

function headingSlug(text: string, fallback: string): string {
  const slug = text
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[\u200c\u200d]/gu, " ")
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-+|-+$/g, "");
  return slug || fallback;
}

/**
 * Sanitize legacy/new content and add stable, unique IDs to every H1-H6 so the
 * public table of contents always points to a real element.
 */
export function prepareArticleContent(sourceHtml: string): {
  html: string;
  headings: ArticleHeading[];
} {
  const cleanHtml = sanitizeArticleHtml(sourceHtml);
  const headings: ArticleHeading[] = [];
  const usedIds = new Set<string>();

  const html = cleanHtml.replace(
    /<h([1-6])([^>]*)>([\s\S]*?)<\/h\1>/gi,
    (_fullMatch, rawLevel: string, rawAttributes: string, innerHtml: string) => {
      const level = Number.parseInt(rawLevel, 10);
      const text = decodeHtmlEntities(
        sanitizeHtml(innerHtml, { allowedTags: [], allowedAttributes: {} }),
      ).trim();
      const existingId = rawAttributes.match(/\sid="([^"]+)"/i)?.[1];
      const baseId = headingSlug(existingId || text, `heading-${headings.length + 1}`);
      let id = baseId;
      let suffix = 2;
      while (usedIds.has(id)) {
        id = `${baseId}-${suffix}`;
        suffix += 1;
      }
      usedIds.add(id);

      headings.push({ level, id, text });
      const attributesWithoutId = rawAttributes.replace(/\s+id="[^"]*"/i, "");
      return `<h${level}${attributesWithoutId} id="${id}">${innerHtml}</h${level}>`;
    },
  );

  return { html, headings };
}

export function absoluteMediaUrl(url: string, siteUrl = "https://lebaszirzanane.ir"): string {
  if (/^https?:\/\//i.test(url)) return url;
  return new URL(url, siteUrl).toString();
}

/** Escape characters that can terminate a JSON-LD script element in HTML. */
export function serializeJsonLd(value: unknown): string {
  return JSON.stringify(value)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}
