import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { getAdminOrderDetail } from "@/lib/adminOrders";
import { hasPermission } from "@/lib/rbac";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await auth();
  if (!hasPermission(session?.user?.role, "MANAGE_ORDERS")) {
    return NextResponse.json({ error: "دسترسی غیرمجاز است." }, { status: 403 });
  }
  const { id } = await params;
  const order = await getAdminOrderDetail(id);
  return order
    ? NextResponse.json({ order }, { headers: { "Cache-Control": "private, no-store" } })
    : NextResponse.json({ error: "سفارش یافت نشد." }, { status: 404 });
}
