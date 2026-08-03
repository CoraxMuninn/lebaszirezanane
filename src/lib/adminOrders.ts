/* eslint-disable @typescript-eslint/no-unused-vars */
import { Order } from "@/generated/prisma/client";
import "server-only";

import type { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { getProductMainImage } from "@/lib/inventory";
import type {
  Address,
  AdminOrderDetail,
  AdminOrderListItem,
  PaginatedAdminOrders,
} from "@/lib/types";
import {
  PAYMENT_STATUSES,
  SHIPPING_STATUSES,
  normalizeOrderStatus,
} from "@/lib/orderStatus";

const ORDER_PAGE_SIZE = 20;
const MAX_ORDER_PAGE_SIZE = 50;

function integerParam(value: string | null, fallback: number, max = Number.MAX_SAFE_INTEGER): number {
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? Math.min(parsed, max) : fallback;
}

function nonNegativeParam(value: string | null): number | undefined {
  if (!value) return undefined;
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= 0 ? Math.round(parsed) : undefined;
}

function dateParam(value: string | null, endOfDay = false): Date | undefined {
  if (!value) return undefined;
  const date = new Date(`${value}T${endOfDay ? "23:59:59.999" : "00:00:00.000"}Z`);
  return Number.isNaN(date.getTime()) ? undefined : date;
}

function parseAddress(value: string): Address | null {
  try {
    const address = JSON.parse(value) as Partial<Address>;
    return typeof address.receiver === "string" && typeof address.address === "string"
      ? {
          id: typeof address.id === "string" ? address.id : "snapshot",
          title: typeof address.title === "string" ? address.title : "آدرس سفارش",
          receiver: address.receiver,
          phone: typeof address.phone === "string" ? address.phone : "",
          province: typeof address.province === "string" ? address.province : "",
          city: typeof address.city === "string" ? address.city : "",
          address: address.address,
          postalCode: typeof address.postalCode === "string" ? address.postalCode : "",
        }
      : null;
  } catch {
    return null;
  }
}

function toListItem(order: {
  id: string;
  createdAt: Date;
  totalAmount: number;
  paymentStatus: string;
  status: string;
  shippingStatus: string;
  trackingCode: string | null;
  user: { id: string; name: string | null; phone: string };
  _count: { items: number };
}): AdminOrderListItem {
  return {
    id: order.id,
    customerId: order.user.id,
    customerName: order.user.name ?? "کاربر بدون نام",
    customerPhone: order.user.phone,
    createdAt: order.createdAt.toISOString(),
    itemsCount: order._count.items,
    totalAmount: order.totalAmount,
    paymentStatus: order.paymentStatus,
    orderStatus: normalizeOrderStatus(order.status) ?? order.status,
    shippingStatus: order.shippingStatus,
    trackingCode: order.trackingCode,
  };
}

export async function listAdminOrders(searchParams: URLSearchParams): Promise<PaginatedAdminOrders> {
  const page = integerParam(searchParams.get("page"), 1);
  const pageSize = integerParam(searchParams.get("pageSize"), ORDER_PAGE_SIZE, MAX_ORDER_PAGE_SIZE);
  const query = (searchParams.get("q") ?? "").trim();
  const paymentStatus = searchParams.get("paymentStatus") ?? "";
  const orderStatusInput = searchParams.get("orderStatus") ?? "";
  const orderStatus = normalizeOrderStatus(orderStatusInput);
  const shippingStatus = searchParams.get("shippingStatus") ?? "";
  const dateFrom = dateParam(searchParams.get("dateFrom"));
  const dateTo = dateParam(searchParams.get("dateTo"), true);
  const minPrice = nonNegativeParam(searchParams.get("minPrice"));
  const maxPrice = nonNegativeParam(searchParams.get("maxPrice"));
  const sort = searchParams.get("sort") ?? "newest";

  const where: Prisma.OrderWhereInput = {
    ...(query
      ? {
          OR: [
            { id: { contains: query } },
            { user: { name: { contains: query } } },
            { user: { phone: { contains: query } } },
          ],
        }
      : {}),
    ...((PAYMENT_STATUSES as readonly string[]).includes(paymentStatus) ? { paymentStatus } : {}),
    ...(orderStatus ? { status: orderStatus } : {}),
    ...((SHIPPING_STATUSES as readonly string[]).includes(shippingStatus) ? { shippingStatus } : {}),
    ...(dateFrom || dateTo ? { createdAt: { gte: dateFrom, lte: dateTo } } : {}),
    ...(minPrice !== undefined || maxPrice !== undefined
      ? { totalAmount: { gte: minPrice, lte: maxPrice } }
      : {}),
  };
  const orderBy: Prisma.OrderOrderByWithRelationInput =
    sort === "oldest" ? { createdAt: "asc" }
      : sort === "highest" ? { totalAmount: "desc" }
        : sort === "lowest" ? { totalAmount: "asc" }
          : { createdAt: "desc" };

  const [orders, totalItems] = await Promise.all([
    prisma.order.findMany({
      where,
      orderBy,
      skip: (page - 1) * pageSize,
      take: pageSize,
      select: {
        id: true,
        createdAt: true,
        totalAmount: true,
        paymentStatus: true,
        status: true,
        shippingStatus: true,
        trackingCode: true,
        user: { select: { id: true, name: true, phone: true } },
        _count: { select: { items: true } },
      },
    }),
    prisma.order.count({ where }),
  ]);

  return {
    items: orders.map(toListItem),
    page,
    pageSize,
    totalItems,
    totalPages: Math.max(1, Math.ceil(totalItems / pageSize)),
  };
}

export async function getAdminOrderDetail(id: string): Promise<AdminOrderDetail | null> {
  const order = await prisma.order.findUnique({
    where: { id },
    include: {
      user: { select: { id: true, name: true, phone: true } },
      items: {
        include: {
          product: { select: { slug: true, variants: true } },
        },
      },
      _count: { select: { items: true } },
    },
  });
  if (!order) return null;

  const base = toListItem(order);
  return {
    ...base,
    customer: {
      id: order.user.id,
      name: order.user.name ?? "کاربر بدون نام",
      phone: order.user.phone,
      address: parseAddress(order.shippingAddress),
    },
    items: order.items.map((item) => ({
      id: item.id,
      productId: item.productId,
      productSlug: item.product.slug,
      image: item.productImageSnapshot ?? getProductMainImage(item.product.variants),
      name: item.productTitleSnapshot,
      variant: item.variantSnapshot ?? `${item.color} / ${item.size}`,
      color: item.color,
      size: item.size,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
      lineTotal: item.unitPrice * item.quantity,
    })),
    payment: {
      gateway: order.paymentGateway,
      authority: order.paymentAuthority,
      transactionId: order.paymentRefId,
      status: order.paymentStatus,
      discountAmount: order.discountAmount,
    },
    shipping: {
      method: order.shippingMethod,
      trackingCode: order.trackingCode,
      status: order.shippingStatus,
      discreet: order.discreetShipping,
    },
  };
}
