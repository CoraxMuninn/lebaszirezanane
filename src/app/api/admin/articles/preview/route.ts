import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/auth";
import { isAtLeastAdmin } from "@/lib/rbac";
import {
  sanitizeArticleHtml,
  validateArticleHeadingHierarchy,
} from "@/lib/articles";

const previewSchema = z.object({
  content: z.string().max(500_000),
});

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.role || !isAtLeastAdmin(session.user.role)) {
    return NextResponse.json({ error: "دسترسی غیرمجاز است." }, { status: 403 });
  }

  const parsed = previewSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "محتوای پیش‌نمایش معتبر نیست." }, { status: 400 });
  }

  const html = sanitizeArticleHtml(parsed.data.content);
  const hierarchy = validateArticleHeadingHierarchy(html);
  if (!hierarchy.valid) {
    return NextResponse.json({ error: hierarchy.error }, { status: 422 });
  }
  return NextResponse.json(
    { html, headingLevels: hierarchy.levels },
    { headers: { "Cache-Control": "private, no-store" } },
  );
}
