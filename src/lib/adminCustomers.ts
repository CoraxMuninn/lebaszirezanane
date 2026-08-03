import { User, Order } from "@/generated/prisma/client";
interface GroupRow { userId: string; _sum?: { totalAmount?: number | null }; _max?: { createdAt?: Date | null } }

import "server-only";

import type { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import type { Address, AdminCustomerProfile, PaginatedAdminCustomers } from "@/lib/types";

const CUSTOMER_PAGE_SIZE = 20;

function pageParam(value: string | null): number {
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : 1;
}

function parseAddresses(value: string): Address[] {
  try {
    const parsed = JSON.parse(value) as unknown;
    return Array.isArray(parsed) ? parsed.filter((address): address is Address => {
      return typeof address === "object" && address !== null && "id" in address && "address" in address;
    }) : [];
  } catch {
    return [];
  }
}

export async function listAdminCustomers(searchParams: URLSearchParams): Promise<PaginatedAdminCustomers> {
  const page = pageParam(searchParams.get("page"));
  const query = (searchParams.get("q") ?? "").trim();
  const role = searchParams.get("role") ?? "";
  const activity = searchParams.get("activity") ?? "";
  const where: Prisma.UserWhereInput = {
    ...(query ? { OR: [{ name: { contains: query } }, { phone: { contains: query } }] } : {}),
    ...(["CUSTOMER", "ADMIN", "OWNER"].includes(role) ? { role } : {}),
    ...(activity === "withOrders" ? { orders: { some: {} } } : {}),
    ...(activity === "withoutOrders" ? { orders: { none: {} } } : {}),
  };

  const [users, totalItems] = await Promise.all([
    prisma.user.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * CUSTOMER_PAGE_SIZE,
      take: CUSTOMER_PAGE_SIZE,
      select: {
        id: true,
        name: true,
        phone: true,
        role: true,
        createdAt: true,
        _count: { select: { orders: true } },
      },
    }),
    prisma.user.count({ where }),
  ]);
  const userIds = users.map((user) => user.id);
  const [spending, recentOrders] = userIds.length
    ? await Promise.all([
        prisma.order.groupBy({
          by: ["userId"],
          where: { userId: { in: userIds }, paymentStatus: "Paid" },
          _sum: { totalAmount: true },
        }),
        prisma.order.groupBy({
          by: ["userId"],
          where: { userId: { in: userIds } },
          _max: { createdAt: true },
        }),
      ])
    : [[], []];
  const spendingMap = new Map(spending.map((row: GroupRow) => [row.userId, row._sum?.totalAmount ?? 0]));
  const lastOrderMap = new Map(
    recentOrders.flatMap((order: GroupRow) => order._max?.createdAt ? [[order.userId, order._max.createdAt] as const] : []),
  );

  return {
    items: users.map((user) => ({
      id: user.id,
      name: user.name ?? "کاربر بدون نام",
      phone: user.phone,
      role: user.role,
      registeredAt: user.createdAt.toISOString(),
      totalOrders: (user as User & { _count: { orders: number } })._count.orders,
      totalSpending: spendingMap.get(user.id) ?? 0,
      lastOrderAt: (() => {
        const d = lastOrderMap.get(user.id);
        return d instanceof Date ? d.toISOString() : null;
      })(),
    })),
    page,
    pageSize: CUSTOMER_PAGE_SIZE,
    totalItems,
    totalPages: Math.max(1, Math.ceil(totalItems / CUSTOMER_PAGE_SIZE)),
  };
}

export async function getAdminCustomerProfile(id: string): Promise<AdminCustomerProfile | null> {
  const user = await prisma.user.findUnique({
    where: { id },
    include: {
      orders: {
        orderBy: { createdAt: "desc" },
        include: {
          items: {
            include: { product: { select: { slug: true } } },
          },
          _count: { select: { items: true } },
        },
      },
    },
  });
  if (!user) return null;

  const paidOrders = user.orders.filter((order) => order.paymentStatus === "Paid");
  const purchasedMap = new Map<string, AdminCustomerProfile["purchasedProducts"][number]>();
  for (const order of paidOrders) {
    for (const item of order.items) {
      const existing = purchasedMap.get(item.productId) ?? {
        productId: item.productId,
        title: item.productTitleSnapshot,
        slug: item.product.slug,
        quantity: 0,
        totalSpent: 0,
      };
      existing.quantity += item.quantity;
      existing.totalSpent += item.unitPrice * item.quantity;
      purchasedMap.set(item.productId, existing);
    }
  }
  const totalSpending = paidOrders.reduce((sum: number, order: Order) => sum + order.totalAmount, 0);

  return {
    id: user.id,
    name: user.name ?? "کاربر بدون نام",
    phone: user.phone,
    role: user.role,
    registeredAt: user.createdAt.toISOString(),
    totalOrders: user.orders.length,
    totalSpending,
    lastOrderAt: user.orders[0]?.createdAt.toISOString() ?? null,
    addresses: parseAddresses(user.addresses),
    orders: user.orders.map((order) => ({
      id: order.id,
      createdAt: order.createdAt.toISOString(),
      status: order.status,
      paymentStatus: order.paymentStatus,
      totalAmount: order.totalAmount,
      itemsCount: order._count.items,
    })),
    purchasedProducts: [...purchasedMap.values()].sort((a, b) => b.totalSpent - a.totalSpent),
  };
}
