import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { listAdminOrders } from "@/lib/adminOrders";
import { hasPermission } from "@/lib/rbac";

export async function GET(request: Request) {
  const session = await auth();
  if (!hasPermission(session?.user?.role, "MANAGE_ORDERS")) {
    return NextResponse.json({ error: "دسترسی غیرمجاز است." }, { status: 403 });
  }
  try {
    const result = await listAdminOrders(new URL(request.url).searchParams);
    return NextResponse.json(result, { headers: { "Cache-Control": "private, no-store" } });
  } catch {
    return NextResponse.json({ error: "دریافت سفارش‌ها ناموفق بود." }, { status: 500 });
  }
}
