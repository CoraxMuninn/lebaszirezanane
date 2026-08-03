export const SITE_CONFIG = Object.freeze({
  name: "Lebaszirzanane",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://lebaszirzanane.ir",
  locale: "fa_IR",
  currency: "IRR",
  defaultImage: "/images/HeroImg.jpg",
});

export function absoluteSiteUrl(pathOrUrl: string): string {
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
  return new URL(pathOrUrl, SITE_CONFIG.url).toString();
}
