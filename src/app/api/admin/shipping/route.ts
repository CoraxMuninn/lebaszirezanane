import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { hasPermission } from "@/lib/rbac";
import { prisma } from "@/lib/prisma";
import { listShippingSettings } from "@/lib/shipping";
import { shippingMethodInputSchema, shippingZoneInputSchema } from "@/lib/shippingValidation";
import { SHIPPING_CONFIG } from "@/lib/shippingConfig";

async function authorized() {
  const session = await auth();
  return hasPermission(session?.user?.role, "MANAGE_SETTINGS");
}

export async function GET() {
  if (!(await authorized())) return NextResponse.json({ error: "دسترسی غیرمجاز است." }, { status: 403 });
  return NextResponse.json({ methods: await listShippingSettings() }, { headers: { "Cache-Control": "private, no-store" } });
}

export async function POST(request: Request) {
  if (!(await authorized())) return NextResponse.json({ error: "دسترسی غیرمجاز است." }, { status: 403 });
  const body = await request.json().catch(() => null) as { action?: string; data?: unknown } | null;
  if (body?.action === "saveMethod") {
    const parsed = shippingMethodInputSchema.safeParse(body.data);
    if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
    const { id, code, ...data } = parsed.data;
    let method: { id: string } | null = null;
    if (id) {
      method = await prisma.shippingMethod.update({
        where: { id },
        data: { ...data, ...(code ? { code } : {}) },
      });
    } else {
      if (!code) return NextResponse.json({ error: "کد روش ارسال الزامی است." }, { status: 400 });
      method = await prisma.shippingMethod.create({ data: { ...data, code } });
    }
    // Return the persisted row so the admin can replace its transient client id
    // (e.g. "new-method-…") with the real database id. Without this, any zone
    // saved under a freshly-created method references a non-existent method row
    // and fails with a foreign-key error.
    return NextResponse.json({ success: true, method });
  }
  if (body?.action === "deleteMethod" && typeof body.data === "string") {
    await prisma.shippingMethod.delete({ where: { id: body.data } });
    return NextResponse.json({ success: true });
  }
  if (body?.action === "deleteZone" && typeof body.data === "string") {
    await prisma.shippingZone.delete({ where: { id: body.data } });
    return NextResponse.json({ success: true });
  }
  if (body?.action === "saveZone") {
    const parsed = shippingZoneInputSchema.safeParse(body.data);
    if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
    const { id, provinces, ...data } = parsed.data;
    // Free shipping is a global rule (see `lib/shippingConfig`), so every zone
    // is persisted with the same threshold regardless of what the client sent.
    // This keeps the stored rows consistent with what `calculateShippingQuote`
    // actually applies. Province-specific price/priority/enabled are untouched.
    const persistence = {
      ...data,
      provinces: JSON.stringify(provinces),
      freeShippingEnabled: true,
      freeShippingThreshold: SHIPPING_CONFIG.freeShippingThreshold,
    };
    if (id) await prisma.shippingZone.update({ where: { id }, data: persistence });
    else await prisma.shippingZone.create({ data: persistence });
    return NextResponse.json({ success: true });
  }
  return NextResponse.json({ error: "عملیات نامعتبر است." }, { status: 400 });
}
