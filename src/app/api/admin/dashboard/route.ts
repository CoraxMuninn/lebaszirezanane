import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { getDashboardMetrics } from "@/lib/dashboardQueries";
import { isAtLeastAdmin } from "@/lib/rbac";

export async function GET() {
  const session = await auth();
  if (!session?.user?.role || !isAtLeastAdmin(session.user.role)) {
    return NextResponse.json({ error: "دسترسی غیرمجاز است." }, { status: 403 });
  }

  try {
    const metrics = await getDashboardMetrics();
    return NextResponse.json(metrics, {
      headers: { "Cache-Control": "private, no-store" },
    });
  } catch {
    return NextResponse.json(
      { error: "دریافت اطلاعات لحظه‌ای داشبورد ناموفق بود." },
      { status: 500 },
    );
  }
}
