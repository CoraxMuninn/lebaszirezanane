import type { LucideIcon } from "lucide-react";
import { Edit3, Heart, MapPin, Package, ShoppingBag } from "lucide-react";

export interface AccountTabConfig {
  id: string;
  label: string;
  icon: LucideIcon;
}

export const ACCOUNT_TABS = [
  { id: "dashboard", label: "خلاصه فعالیت‌ها", icon: Package },
  { id: "orders", label: "سفارش‌های من", icon: ShoppingBag },
  { id: "addresses", label: "نشانی‌های ارسال", icon: MapPin },
  { id: "wishlist", label: "علاقه‌مندی‌های من", icon: Heart },
  { id: "edit-profile", label: "ویرایش پروفایل", icon: Edit3 },
] as const satisfies readonly AccountTabConfig[];

export type AccountTabId = (typeof ACCOUNT_TABS)[number]["id"];

export const ACCOUNT_TAB_IDS = ACCOUNT_TABS.map((tab) => tab.id) as AccountTabId[];

export function isAccountTabId(value: string): value is AccountTabId {
  return ACCOUNT_TAB_IDS.includes(value as AccountTabId);
}
