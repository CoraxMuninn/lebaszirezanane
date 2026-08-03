import type { ProductVariant } from "@/lib/types";
import {
  PRODUCT_FALLBACK_IMAGE as SHARED_PRODUCT_FALLBACK_IMAGE,
  getProductMainImage as getSharedProductMainImage,
  parseProductVariants as parseSharedProductVariants,
} from "@/lib/inventory";

export const PRODUCT_FALLBACK_IMAGE = SHARED_PRODUCT_FALLBACK_IMAGE;

export const PRODUCT_DETAIL_TABS = [
  { id: "description", label: "توضیحات محصول" },
  { id: "specs", label: "مشخصات و راهنمای مراقبت" },
  { id: "reviews", label: "نظرات" },
] as const;

export type ProductDetailTabId = (typeof PRODUCT_DETAIL_TABS)[number]["id"];

export const PRODUCT_TRUST_BADGES = [
  {
    key: "shipping",
    title: "ارسال سریع تهران",
    description: "بسته‌بندی کاملاً محرمانه",
    icon: "truck",
  },
  {
    key: "quality",
    title: "تضمین اصالت کالا",
    description: "۷ روز ضمانت بازگشت",
    icon: "shield",
  },
  {
    key: "support",
    title: "پشتیبانی ۲۴/۷",
    description: "همیشه در کنار شما هستیم",
    icon: "rotate",
  },
] as const;

export function parseProductVariants(
  variants: string | ProductVariant[] | unknown,
): ProductVariant[] {
  return parseSharedProductVariants(variants);
}

export function getProductMainImage(
  variants: string | ProductVariant[] | undefined,
): string {
  return getSharedProductMainImage(variants ?? []);
}

export function getVariantImages(
  variant: ProductVariant | undefined,
): string[] {
  return variant?.images?.length ? variant.images : [PRODUCT_FALLBACK_IMAGE];
}
