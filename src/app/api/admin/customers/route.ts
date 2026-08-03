import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { listAdminCustomers } from "@/lib/adminCustomers";
import { isAtLeastAdmin } from "@/lib/rbac";

export async function GET(request: Request) {
  const session = await auth();
  if (!isAtLeastAdmin(session?.user?.role)) {
    return NextResponse.json({ error: "دسترسی غیرمجاز است." }, { status: 403 });
  }
  const result = await listAdminCustomers(new URL(request.url).searchParams);
  return NextResponse.json(result, { headers: { "Cache-Control": "private, no-store" } });
}
