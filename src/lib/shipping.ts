import { ShippingMethod, ShippingZone } from "@/generated/prisma/client";
type ShippingMethodWithZones = ShippingMethod & { zones: ShippingZone[] };
import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import type { ShippingMethodAdmin, ShippingQuote } from "@/lib/types";
import {
  SHIPPING_CONFIG,
  qualifiesForFreeShipping,
  flatShippingPrice,
} from "@/lib/shippingConfig";

function normalizeProvince(value: string): string {
  return value.normalize("NFKC").replace(/ي/g, "ی").replace(/ك/g, "ک").trim();
}

function parseProvinces(value: string): string[] {
  try {
    const parsed = JSON.parse(value) as unknown;
    return Array.isArray(parsed)
      ? parsed.filter((province): province is string => typeof province === "string").map(normalizeProvince)
      : [];
  } catch {
    return [];
  }
}

type ShippingDb = Pick<Prisma.TransactionClient, "shippingMethod">;

export async function calculateShippingQuote(
  provinceInput: string,
  subtotal: number,
  db: ShippingDb = prisma,
): Promise<ShippingQuote> {
  const province = normalizeProvince(provinceInput);
  if (!province) throw new Error("استان مقصد مشخص نشده است.");

  // The admin's saved shipping configuration is the source of truth: the first
  // enabled method's zone that covers the destination province (exact match, or
  // the "*" fallback) supplies the price. If no enabled method/zone is
  // configured for the province we fall back to the flat default rule
  // (Tehran -> 100,000; elsewhere -> 150,000) so checkout and order creation
  // always resolve a price.
  const methods = await db.shippingMethod.findMany({
    where: { isEnabled: true },
    orderBy: { createdAt: "asc" },
    include: { zones: { where: { isEnabled: true }, orderBy: { priority: "desc" } } },
  });
  const method = methods[0];

  // Only a zone that explicitly covers the destination province (exact match)
  // or the "*" all-other fallback should price this order. A zone listing other
  // provinces must not be reused for an unrelated province — that would override
  // the flat default rule for a location the operator never configured.
  let zone: ShippingZone | undefined;
  if (method) {
    zone =
      method.zones.find((item) => parseProvinces(item.provinces).includes(province)) ??
      method.zones.find((item) => parseProvinces(item.provinces).includes("*"));
  }

  const basePrice = zone ? zone.price : flatShippingPrice(province);
  const estimatedMinDays = method?.estimatedMinDays ?? 1;
  const estimatedMaxDays = method?.estimatedMaxDays ?? 3;
  const zoneId = zone?.id ?? "";
  const zoneName = zone?.name ?? "";

  const threshold = SHIPPING_CONFIG.freeShippingThreshold;
  const isFree = qualifiesForFreeShipping(subtotal);
  return {
    province,
    methodId: method?.id ?? "default",
    methodCode: method?.code ?? "Standard",
    methodName: method?.name ?? "ارسال استاندارد",
    zoneId,
    zoneName,
    basePrice,
    shippingPrice: isFree ? 0 : basePrice,
    isFree,
    freeShippingThreshold: threshold,
    estimatedMinDays,
    estimatedMaxDays,
    estimatedDeliveryText: `${estimatedMinDays.toLocaleString("fa-IR")} تا ${estimatedMaxDays.toLocaleString("fa-IR")} روز کاری`,
  };
}

export async function listShippingSettings(): Promise<ShippingMethodAdmin[]> {
  const methods = await prisma.shippingMethod.findMany({
    orderBy: { createdAt: "asc" },
    include: { zones: { orderBy: { priority: "desc" } } },
  });
  return methods.map((method: ShippingMethodWithZones) => ({
    id: method.id,
    code: method.code,
    name: method.name,
    isEnabled: method.isEnabled,
    estimatedMinDays: method.estimatedMinDays,
    estimatedMaxDays: method.estimatedMaxDays,
    zones: method.zones.map((zone: ShippingZone) => {
      const provinces = parseProvinces(zone.provinces);
      return {
        id: zone.id,
        name: zone.name,
        provinces,
        // Return the actual stored price so the admin can review and edit the
        // value that checkout/order creation will apply. (The flat default rule
        // in `lib/shippingConfig` only kicks in when no matching zone exists.)
        price: zone.price,
        freeShippingThreshold: SHIPPING_CONFIG.freeShippingThreshold,
        freeShippingEnabled: true,
        isEnabled: zone.isEnabled,
        priority: zone.priority,
      };
    }),
  }));
}
