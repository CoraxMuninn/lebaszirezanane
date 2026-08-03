/**
 * Shared client-safe types used across components and API routes.
 *
 * These are intentionally lightweight and serializable so they can safely cross
 * the server/client boundary without pulling server-only code into bundles.
 */

import type { Prisma } from "@/generated/prisma/client";
import type { StockLevel } from "@/lib/inventoryConfig";

export type UserPayload = Prisma.UserGetPayload<{
  select: {
    id: true;
    phone: true;
    name: true;
    role: true;
    addresses: true;
    wishlistIds: true;
    createdAt: true;
  };
}>;

export type UserWithAddresses = Prisma.UserGetPayload<{
  select: { id: true; phone: true; name: true; role: true; addresses: true };
}>;

export type CategoryPayload = Prisma.CategoryGetPayload<{
  include: {
    children: {
      include: {
        seoContent: {
          include: {
            faqs: true;
          };
        };
      };
    };
    seoContent: {
      include: {
        faqs: true;
      };
    };
  };
}>;

/** Minimal category shape used in breadcrumb / navigation paths. */
export interface CategoryCrumb {
  id: string;
  name: string;
  slug: string;
}

/**
 * Storefront product whose category carries its parent, so every surface
 * (cards, sliders, product page, search) can render the full hierarchy
 * (e.g. «سوتین / فنردار») without extra round-trips.
 */
export type StorefrontCategory = Prisma.CategoryGetPayload<{
  include: { parent: true };
}>;

export type ProductPayload = Prisma.ProductGetPayload<{
  include: { category: true };
}>;

export type OrderPayload = Prisma.OrderGetPayload<{
  include: {
    items: {
      include: {
        product: { select: { slug: true } };
      };
    };
  };
}>;

export interface AdminOrderListItem {
  id: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  createdAt: string;
  itemsCount: number;
  totalAmount: number;
  paymentStatus: string;
  orderStatus: string;
  shippingStatus: string;
  trackingCode: string | null;
}

export interface AdminOrderDetailItem {
  id: string;
  productId: string;
  productSlug: string;
  image: string;
  name: string;
  variant: string;
  color: string;
  size: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

export interface AdminOrderDetail extends AdminOrderListItem {
  customer: { id: string; name: string; phone: string; address: Address | null };
  items: AdminOrderDetailItem[];
  payment: {
    gateway: string;
    authority: string | null;
    transactionId: string | null;
    status: string;
    discountAmount: number;
  };
  shipping: {
    method: string;
    trackingCode: string | null;
    status: string;
    discreet: boolean;
  };
}

export interface PaginatedAdminOrders {
  items: AdminOrderListItem[];
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
}

export type OrderItemPayload = OrderPayload["items"][number];

export type ReviewPayload = Prisma.ReviewGetPayload<{
  include: { user: { select: { name: true; phone: true } }; product: { select: { title: true; slug: true } } };
}>;

export type DiscountCodePayload = Prisma.DiscountCodeGetPayload<true>;

export type ArticlePayload = Prisma.ArticleGetPayload<{
  include: { category: true };
}>;

export interface Address {
  id: string;
  title: string;
  receiver: string;
  phone: string;
  province: string;
  city: string;
  address: string;
  postalCode: string;
}

export interface NewAddress {
  title: string;
  receiver: string;
  phone: string;
  province: string;
  city: string;
  address: string;
  postalCode: string;
}

export interface CartItem {
  productId: string;
  title: string;
  color: string;
  size: string;
  quantity: number;
  price: number;
  image: string;
  /** Latest physical SKU stock returned by the authoritative pricing endpoint. */
  availableStock?: number;
  /** False/undefined for legacy cart rows until the server refresh completes. */
  inventoryChecked?: boolean;
}

export interface ProductVariantSize {
  size: string;
  stock: number;
  sku: string;
  priceOverride: number | null;
}

export interface ProductVariant {
  color: string;
  colorName: string;
  colorKey?: string;
  colorValue?: string;
  colorHoverValue?: string;
  colorShade?: number;
  images: string[];
  sizes: ProductVariantSize[];
}

export interface ProductVariantForm {
  color: string;
  colorName: string;
  colorKey?: string;
  colorValue?: string;
  colorHoverValue?: string;
  colorShade?: number;
  images: string[];
  sizes: ProductVariantSize[];
}

export interface ProductFaq {
  question: string;
  answer: string;
}

export interface ProductForm {
  title: string;
  slug: string;
  description: string;
  categoryId: string;
  basePrice: string;
  metaTitle: string;
  metaDescription: string;
  canonicalUrl: string;
  indexStatus: boolean;
  published: boolean;
  featured: boolean;
  variants: ProductVariantForm[];
  faq: ProductFaq[];
}

export interface ColorInput {
  color: string;
  colorName: string;
}

export interface SizeInput {
  size: string;
  stock: string;
  sku: string;
  priceOverride: string;
}

export interface CategoryForm {
  name: string;
  slug: string;
  parentId: string;
  sortOrder: string;
  metaTitle?: string;
  metaDescription?: string;
  introText?: string;
  buyingGuideTitle?: string;
  buyingGuide?: string;
  faqs?: Array<{ question: string; answer: string; order?: number }>;
}

export interface ArticleForm {
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  featuredImage: string;
  categoryId: string;
  metaTitle: string;
  metaDescription: string;
  canonicalUrl: string;
  indexStatus: boolean;
  publishStatus: string;
}

export interface DiscountForm {
  code: string;
  type: string;
  value: string;
  minimumPurchaseAmount: string;
  startsAt: string;
  expiresAt: string;
  usageLimit: string;
  isActive: boolean;
}

export interface ShippingQuote {
  province: string;
  methodId: string;
  methodCode: string;
  methodName: string;
  zoneId: string;
  zoneName: string;
  basePrice: number;
  shippingPrice: number;
  isFree: boolean;
  freeShippingThreshold: number | null;
  estimatedMinDays: number;
  estimatedMaxDays: number;
  estimatedDeliveryText: string;
}

export interface ShippingMethodAdmin {
  id: string;
  code: string;
  name: string;
  isEnabled: boolean;
  estimatedMinDays: number;
  estimatedMaxDays: number;
  zones: Array<{
    id: string;
    name: string;
    provinces: string[];
    price: number;
    freeShippingThreshold: number | null;
    freeShippingEnabled: boolean;
    isEnabled: boolean;
    priority: number;
  }>;
}

export interface PriceBreakdown {
  originalPrice: number;
  discountAmount: number;
  finalPrice: number;
  percentageSaved: number;
}

export interface ProductPromotionPricing extends PriceBreakdown {
  promotionId: string;
  promotionName: string;
  campaignType: string;
  badgeText: string;
  badgeColor: string;
  bannerColor: string;
  featuredBadge: boolean;
  appliedPromotionIds: string[];
  variantPrices: Record<string, PriceBreakdown>;
}

export type StorefrontProduct = ProductPayload & {
  category: StorefrontCategory;
  promotionPricing: ProductPromotionPricing | null;
};

export interface PromotionAdminItem {
  id: string;
  name: string;
  description: string;
  campaignType: string;
  discountType: string;
  value: number;
  scope: string;
  startsAt: string;
  endsAt: string;
  isActive: boolean;
  priority: number;
  featuredBadge: boolean;
  badgeText: string;
  badgeColor: string;
  bannerColor: string;
  stackingEnabled: boolean;
  categoryIds: string[];
  productIds: string[];
  affectedProductsCount: number;
}

export interface WishlistProduct {
  id: string;
  title: string;
  slug: string;
  basePrice: number;
  stock: number;
  variants: string;
  categoryId: string;
  category: { name: string; parent: { name: string } | null };
  promotionPricing?: ProductPromotionPricing | null;
}

export interface SearchResultProduct {
  id: string;
  title: string;
  slug: string;
  originalPrice: number;
  finalPrice: number;
  discountPercentage: number;
  promotionBadge: string | null;
  promotionBadgeColor: string | null;
  categoryName: string;
  image: string;
  isAvailable: boolean;
}

export interface SearchResultArticle {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  categoryName: string;
  image: string;
}

export interface AdminCustomerListItem {
  id: string;
  name: string;
  phone: string;
  role: string;
  registeredAt: string;
  totalOrders: number;
  totalSpending: number;
  lastOrderAt: string | null;
}

export interface AdminCustomerProfile extends AdminCustomerListItem {
  addresses: Address[];
  orders: Array<{
    id: string;
    createdAt: string;
    status: string;
    paymentStatus: string;
    totalAmount: number;
    itemsCount: number;
  }>;
  purchasedProducts: Array<{
    productId: string;
    title: string;
    slug: string;
    quantity: number;
    totalSpent: number;
  }>;
}

export interface PaginatedAdminCustomers {
  items: AdminCustomerListItem[];
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
}

export interface AdminInventoryProduct {
  id: string;
  title: string;
  categoryId: string;
  categoryName: string;
  image: string;
  stock: number;
  availableSkuCount: number;
  totalSkuCount: number;
  stockStatus: "available" | "low" | "out";
  updatedAt: string;
}

export interface AdminInventoryLog {
  id: string;
  productId: string | null;
  productTitle: string;
  previousQuantity: number;
  newQuantity: number;
  reason: string;
  source: string;
  actorName: string;
  orderId: string | null;
  createdAt: string;
}

export interface AdminInventoryData {
  products: AdminInventoryProduct[];
  history: AdminInventoryLog[];
  summary: {
    totalProducts: number;
    availableProducts: number;
    lowStockProducts: number;
    outOfStockProducts: number;
    below20: number;
    below10: number;
    below5: number;
  };
}

export interface DashboardLowStockProduct {
  id: string;
  title: string;
  categoryName: string;
  image: string;
  stock: number;
  stockLevel: StockLevel;
}

export interface DashboardCategoryInventory {
  categoryId: string;
  categoryName: string;
  categorySlug: string;
  stock: number;
  capacityPercentage: number;
  color: string;
}

export interface DashboardMonthlySale {
  key: string;
  label: string;
  revenue: number;
}

export interface DashboardMetrics {
  totalRevenue: number;
  totalOrders: number;
  totalProducts: number;
  totalUsers: number;
  warehouseCapacity: number;
  currentInventory: number;
  remainingCapacity: number;
  usedCapacityPercentage: number;
  lowStockProducts: DashboardLowStockProduct[];
  inventoryByCategory: DashboardCategoryInventory[];
  monthlySales: DashboardMonthlySale[];
  generatedAt: string;
}

export interface AdminData {
  products: ProductPayload[];
  categories: CategoryPayload[];
  articles: ArticlePayload[];
  reviews: ReviewPayload[];
  discountCodes: DiscountCodePayload[];
  dashboardMetrics: DashboardMetrics;
}
