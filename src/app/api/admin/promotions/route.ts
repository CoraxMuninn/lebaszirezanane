import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { hasPermission } from "@/lib/rbac";
import { prisma } from "@/lib/prisma";
import {
  duplicatePromotion,
  listPromotions,
  previewPromotion,
  savePromotion,
} from "@/lib/adminPromotions";
import { promotionInputSchema } from "@/lib/promotionValidation";

async function authorized() {
  const session = await auth();
  return hasPermission(session?.user?.role, "MANAGE_COUPONS");
}

export async function GET() {
  if (!(await authorized())) return NextResponse.json({ error: "دسترسی غیرمجاز است." }, { status: 403 });
  const [promotions, categories, products] = await Promise.all([
    listPromotions(),
    prisma.category.findMany({ orderBy: { sortOrder: "asc" }, select: { id: true, name: true } }),
    prisma.product.findMany({ orderBy: { title: "asc" }, select: { id: true, title: true } }),
  ]);
  return NextResponse.json({ promotions, categories, products }, { headers: { "Cache-Control": "private, no-store" } });
}

export async function POST(request: Request) {
  if (!(await authorized())) return NextResponse.json({ error: "دسترسی غیرمجاز است." }, { status: 403 });
  const body = await request.json().catch(() => null) as { action?: string; id?: string; promotion?: unknown } | null;
  if (!body?.action) return NextResponse.json({ error: "عملیات نامعتبر است." }, { status: 400 });

  if (body.action === "toggle" && body.id) {
    const current = await prisma.promotion.findUnique({ where: { id: body.id } });
    if (!current) return NextResponse.json({ error: "پروموشن یافت نشد." }, { status: 404 });
    await prisma.promotion.update({ where: { id: body.id }, data: { isActive: !current.isActive } });
    return NextResponse.json({ success: true });
  }
  if (body.action === "duplicate" && body.id) {
    await duplicatePromotion(body.id);
    return NextResponse.json({ success: true });
  }

  const parsed = promotionInputSchema.safeParse(body.promotion);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "اطلاعات پروموشن معتبر نیست." }, { status: 400 });
  }
  if (body.action === "preview") {
    return NextResponse.json({ success: true, preview: await previewPromotion(parsed.data) });
  }
  if (body.action === "create" || (body.action === "update" && body.id)) {
    await savePromotion(parsed.data, body.action === "update" ? body.id : undefined);
    return NextResponse.json({ success: true });
  }
  return NextResponse.json({ error: "عملیات نامعتبر است." }, { status: 400 });
}
