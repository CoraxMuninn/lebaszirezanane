import { Prisma } from "@/generated/prisma/client";
import "server-only";

import { prisma } from "@/lib/prisma";
import type { PromotionInput } from "@/lib/promotionValidation";
import type { PromotionAdminItem } from "@/lib/types";
import { calculatePromotionPrice } from "@/lib/promotionPricing";

function promotionData(input: PromotionInput) {
  return {
    name: input.name,
    description: input.description,
    campaignType: input.campaignType,
    discountType: input.discountType,
    value: input.value,
    scope: input.scope,
    startsAt: input.startsAt,
    endsAt: input.endsAt,
    isActive: input.isActive,
    priority: input.priority,
    featuredBadge: input.featuredBadge,
    badgeText: input.badgeText,
    badgeColor: input.badgeColor.toUpperCase(),
    bannerColor: input.bannerColor.toUpperCase(),
    stackingEnabled: input.stackingEnabled,
  };
}

export async function savePromotion(input: PromotionInput, id?: string) {
  return prisma.$transaction(async (tx: Prisma.TransactionClient) => {
    const promotion = id
      ? await tx.promotion.update({ where: { id }, data: promotionData(input) })
      : await tx.promotion.create({ data: promotionData(input) });
    await Promise.all([
      tx.promotionCategory.deleteMany({ where: { promotionId: promotion.id } }),
      tx.promotionProduct.deleteMany({ where: { promotionId: promotion.id } }),
    ]);
    if (input.scope === "Category" && input.categoryIds.length) {
      await tx.promotionCategory.createMany({
        data: input.categoryIds.map((categoryId) => ({ promotionId: promotion.id, categoryId })),
      });
    }
    if (input.scope === "Product" && input.productIds.length) {
      await tx.promotionProduct.createMany({
        data: input.productIds.map((productId) => ({ promotionId: promotion.id, productId })),
      });
    }
    return promotion;
  });
}

export async function listPromotions(): Promise<PromotionAdminItem[]> {
  const promotions = await prisma.promotion.findMany({
    orderBy: [{ priority: "desc" }, { createdAt: "desc" }],
    include: {
      categories: { select: { categoryId: true } },
      products: { select: { productId: true } },
    },
  });
  const categoryIds = [...new Set(promotions.flatMap((promotion) => promotion.categories.map((target) => target.categoryId)))];
  const [globalProductCount, categoryCounts] = await Promise.all([
    prisma.product.count({ where: { published: true } }),
    categoryIds.length
      ? prisma.product.groupBy({
          by: ["categoryId"],
          where: { categoryId: { in: categoryIds }, published: true },
          _count: { _all: true },
        })
      : Promise.resolve([]),
  ]);
  const countMap = new Map(categoryCounts.map((row) => [row.categoryId, row._count._all]));
  return promotions.map((promotion) => ({
    id: promotion.id,
    name: promotion.name,
    description: promotion.description,
    campaignType: promotion.campaignType,
    discountType: promotion.discountType,
    value: promotion.value,
    scope: promotion.scope,
    startsAt: promotion.startsAt.toISOString(),
    endsAt: promotion.endsAt.toISOString(),
    isActive: promotion.isActive,
    priority: promotion.priority,
    featuredBadge: promotion.featuredBadge,
    badgeText: promotion.badgeText,
    badgeColor: promotion.badgeColor,
    bannerColor: promotion.bannerColor,
    stackingEnabled: promotion.stackingEnabled,
    categoryIds: promotion.categories.map((target) => target.categoryId),
    productIds: promotion.products.map((target) => target.productId),
    affectedProductsCount: promotion.scope === "Global"
      ? globalProductCount
      : promotion.scope === "Product"
        ? promotion.products.length
        : promotion.categories.reduce((total, target) => total + (countMap.get(target.categoryId) ?? 0), 0),
  }));
}

export async function duplicatePromotion(id: string) {
  const source = await prisma.promotion.findUniqueOrThrow({
    where: { id },
    include: { categories: true, products: true },
  });
  return prisma.promotion.create({
    data: {
      name: `${source.name} (کپی)`,
      description: source.description,
      campaignType: source.campaignType,
      discountType: source.discountType,
      value: source.value,
      scope: source.scope,
      startsAt: source.startsAt,
      endsAt: source.endsAt,
      isActive: false,
      priority: source.priority,
      featuredBadge: source.featuredBadge,
      badgeText: source.badgeText,
      badgeColor: source.badgeColor,
      bannerColor: source.bannerColor,
      stackingEnabled: source.stackingEnabled,
      categories: { create: source.categories.map((target) => ({ categoryId: target.categoryId })) },
      products: { create: source.products.map((target) => ({ productId: target.productId })) },
    },
  });
}

export async function previewPromotion(input: PromotionInput) {
  const where = input.scope === "Global"
    ? { published: true }
    : input.scope === "Category"
      ? { published: true, categoryId: { in: input.categoryIds } }
      : { published: true, id: { in: input.productIds } };
  const [products, count] = await Promise.all([
    prisma.product.findMany({
      where,
      take: 50,
      orderBy: { title: "asc" },
      select: { id: true, title: true, basePrice: true, category: { select: { name: true } } },
    }),
    prisma.product.count({ where }),
  ]);
  return {
    count,
    products: products.map((product) => ({
      ...product,
      pricing: calculatePromotionPrice(product.basePrice, input),
    })),
  };
}
