import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { getAdminCustomerProfile } from "@/lib/adminCustomers";
import { isAtLeastAdmin } from "@/lib/rbac";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await auth();
  if (!isAtLeastAdmin(session?.user?.role)) {
    return NextResponse.json({ error: "دسترسی غیرمجاز است." }, { status: 403 });
  }
  const { id } = await params;
  const customer = await getAdminCustomerProfile(id);
  return customer
    ? NextResponse.json({ customer }, { headers: { "Cache-Control": "private, no-store" } })
    : NextResponse.json({ error: "کاربر یافت نشد." }, { status: 404 });
}
