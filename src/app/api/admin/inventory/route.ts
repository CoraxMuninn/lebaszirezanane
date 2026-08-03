import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/auth";
import { isAtLeastAdmin } from "@/lib/rbac";
import { getAdminInventoryData } from "@/lib/adminInventory";

const filtersSchema = z.object({
  categoryId: z.union([z.uuid(), z.literal("")]).optional(),
  status: z.enum(["available", "low", "out"]).optional(),
  search: z.string().trim().max(180).optional(),
  sort: z.enum(["lowest", "highest", "recent"]).default("lowest"),
  threshold: z.enum(["5", "10", "20"]).optional(),
});

export async function GET(request: Request) {
  const session = await auth();
  if (!session?.user?.role || !isAtLeastAdmin(session.user.role)) {
    return NextResponse.json({ error: "دسترسی غیرمجاز است." }, { status: 403 });
  }

  const searchParams = Object.fromEntries(new URL(request.url).searchParams.entries());
  const parsed = filtersSchema.safeParse(searchParams);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "فیلتر موجودی معتبر نیست." },
      { status: 400 },
    );
  }

  const data = await getAdminInventoryData({
    categoryId: parsed.data.categoryId || undefined,
    status: parsed.data.status,
    search: parsed.data.search,
    sort: parsed.data.sort,
    threshold: parsed.data.threshold
      ? (Number(parsed.data.threshold) as 5 | 10 | 20)
      : undefined,
  });
  return NextResponse.json(data, {
    headers: { "Cache-Control": "private, no-store" },
  });
}
