import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import {
  parsePersistedCart,
  persistedCartSchema,
  serializePersistedCart,
} from "@/lib/cart";

export async function GET() {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const cart = await prisma.cart.findUnique({
    where: { userId },
    select: { items: true, updatedAt: true },
  });
  return NextResponse.json(
    {
      items: parsePersistedCart(cart?.items ?? "[]"),
      updatedAt: cart?.updatedAt.toISOString() ?? null,
    },
    { headers: { "Cache-Control": "private, no-store" } },
  );
}

export async function PUT(request: Request) {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const parsed = persistedCartSchema.safeParse(
    (await request.json().catch(() => null) as { items?: unknown } | null)?.items,
  );
  if (!parsed.success) {
    return NextResponse.json({ error: "سبد خرید معتبر نیست." }, { status: 400 });
  }

  const cart = await prisma.cart.upsert({
    where: { userId },
    create: { userId, items: serializePersistedCart(parsed.data) },
    update: { items: serializePersistedCart(parsed.data) },
    select: { updatedAt: true },
  });
  return NextResponse.json({ success: true, updatedAt: cart.updatedAt.toISOString() });
}
