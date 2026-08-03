/**
 * Centralized Role-Based Access Control (RBAC) definitions and helpers.
 *
 * This module is framework-agnostic and side-effect free so it can be safely
 * imported from Server Components, Server Actions, Route Handlers, Middleware
 * (edge) and Client Components alike.
 *
 * The application supports exactly three roles:
 *   - OWNER    : full access, including user/role management
 *   - ADMIN    : content & operations management (no user/role management)
 *   - CUSTOMER : storefront user
 *
 * Note: SQLite (the project's database) does not support Prisma enums, so the
 * role is stored as a validated string. Validation/sanitization of role values
 * happens here (see `normalizeRole`) and is enforced on every write path.
 */

export type Role = "OWNER" | "ADMIN" | "CUSTOMER";

export const ROLES: readonly Role[] = ["OWNER", "ADMIN", "CUSTOMER"] as const;

export type Permission =
  | "MANAGE_PRODUCTS"
  | "MANAGE_CATEGORIES"
  | "MANAGE_BRANDS"
  | "MANAGE_ORDERS"
  | "MANAGE_ARTICLES"
  | "MANAGE_COMMENTS"
  | "REPLY_COMMENTS"
  | "MANAGE_REVIEWS"
  | "MANAGE_COUPONS"
  | "MANAGE_SETTINGS"
  | "MANAGE_USERS"
  | "ACCESS_ANALYTICS"
  | "ACCESS_DASHBOARD"
  | "CHANGE_USER_ROLES"
  | "MANAGE_PERMISSIONS"
  // Customer-facing capabilities (used for display / client gating)
  | "WRITE_REVIEWS"
  | "VIEW_ORDERS"
  | "MANAGE_PROFILE";

/** Permission matrix per role. */
export const ROLE_PERMISSIONS: Record<Role, Permission[]> = {
  OWNER: [
    "MANAGE_PRODUCTS",
    "MANAGE_CATEGORIES",
    "MANAGE_BRANDS",
    "MANAGE_ORDERS",
    "MANAGE_ARTICLES",
    "MANAGE_COMMENTS",
    "REPLY_COMMENTS",
    "MANAGE_REVIEWS",
    "MANAGE_COUPONS",
    "MANAGE_SETTINGS",
    "MANAGE_USERS",
    "ACCESS_ANALYTICS",
    "ACCESS_DASHBOARD",
    "CHANGE_USER_ROLES",
    "MANAGE_PERMISSIONS",
    "WRITE_REVIEWS",
    "VIEW_ORDERS",
    "MANAGE_PROFILE",
  ],
  ADMIN: [
    "MANAGE_PRODUCTS",
    "MANAGE_CATEGORIES",
    "MANAGE_BRANDS",
    "MANAGE_ORDERS",
    "MANAGE_ARTICLES",
    "MANAGE_COMMENTS",
    "REPLY_COMMENTS",
    "MANAGE_REVIEWS",
    "MANAGE_COUPONS",
    "MANAGE_SETTINGS",
    "ACCESS_ANALYTICS",
    "ACCESS_DASHBOARD",
    "WRITE_REVIEWS",
    "VIEW_ORDERS",
    "MANAGE_PROFILE",
  ],
  CUSTOMER: ["WRITE_REVIEWS", "VIEW_ORDERS", "MANAGE_PROFILE"],
};

/** Persian labels for UI display. */
export const ROLE_LABELS: Record<Role, string> = {
  OWNER: "مالک",
  ADMIN: "مدیر",
  CUSTOMER: "مشتری",
};

/** Human-readable permission descriptions (Persian) for the management UI. */
export const PERMISSION_LABELS: Record<Permission, string> = {
  MANAGE_PRODUCTS: "مدیریت محصولات",
  MANAGE_CATEGORIES: "مدیریت دسته‌بندی‌ها",
  MANAGE_BRANDS: "مدیریت برندها",
  MANAGE_ORDERS: "مدیریت سفارش‌ها",
  MANAGE_ARTICLES: "مدیریت مقالات",
  MANAGE_COMMENTS: "مدیریت دیدگاه‌ها",
  REPLY_COMMENTS: "پاسخ به دیدگاه‌ها",
  MANAGE_REVIEWS: "مدیریت نظرات",
  MANAGE_COUPONS: "مدیریت کوپن‌ها",
  MANAGE_SETTINGS: "تنظیمات سیستم",
  MANAGE_USERS: "مدیریت کاربران",
  ACCESS_ANALYTICS: "مشاهده تحلیل‌ها",
  ACCESS_DASHBOARD: "دسترسی به پنل مدیریت",
  CHANGE_USER_ROLES: "تغییر نقش کاربران",
  MANAGE_PERMISSIONS: "مدیریت دسترسی‌ها",
  WRITE_REVIEWS: "ثبت نظر",
  VIEW_ORDERS: "مشاهده سفارش‌ها",
  MANAGE_PROFILE: "مدیریت پروفایل",
};

/* ----------------------------- Role guards ----------------------------- */

export function isOwner(role: Role | string | null | undefined): boolean {
  return role === "OWNER";
}

export function isAdmin(role: Role | string | null | undefined): boolean {
  return role === "ADMIN";
}

/** ADMIN or OWNER (anyone allowed into the admin dashboard). */
export function isAtLeastAdmin(role: Role | string | null | undefined): boolean {
  return role === "OWNER" || role === "ADMIN";
}

/** Only OWNER may manage users / change roles. */
export function canManageUsers(role: Role | string | null | undefined): boolean {
  return isOwner(role);
}

export function canChangeRoles(role: Role | string | null | undefined): boolean {
  return isOwner(role);
}

/* ----------------------------- Permissions ----------------------------- */

export function hasPermission(
  role: Role | string | null | undefined,
  permission: Permission,
): boolean {
  if (!role || !(role in ROLE_PERMISSIONS)) return false;
  return ROLE_PERMISSIONS[role as Role].includes(permission);
}

/* ----------------------------- Validation ----------------------------- */

/**
 * Validate and normalize an arbitrary value into a known Role.
 * Returns `null` for anything that is not one of the three allowed roles —
 * this is the primary defense against invalid / privilege-escalation role
 * assignments.
 */
export function normalizeRole(value: unknown): Role | null {
  if (typeof value !== "string") return null;
  const upper = value.toUpperCase();
  return (ROLES as readonly string[]).includes(upper) ? (upper as Role) : null;
}
