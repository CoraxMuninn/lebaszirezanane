import { NextResponse } from "next/server";
import { z } from "zod";
import { searchStore } from "@/lib/search";
import { recordServerEvent } from "@/lib/observability";

const searchSchema = z.string().trim().min(2).max(100);
const RESULT_LIMIT = 5;

export async function GET(request: Request) {
  const parsed = searchSchema.safeParse(new URL(request.url).searchParams.get("q") ?? "");
  if (!parsed.success) {
    return NextResponse.json(
      { products: [], articles: [], query: "" },
      { headers: { "Cache-Control": "no-store" } },
    );
  }

  const rawQuery = parsed.data;

  try {
    // Delegates to the shared search implementation so the API and the
    // `/search` full-results page stay behaviorally identical.
    const { products, articles, query } = await searchStore(rawQuery, {
      productLimit: RESULT_LIMIT,
      articleLimit: RESULT_LIMIT,
    });

    return NextResponse.json(
      { products, articles, query },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    recordServerEvent("error", "search.failed", { queryLength: rawQuery.length }, error);
    return NextResponse.json({ error: "جست‌وجو در حال حاضر در دسترس نیست." }, { status: 500 });
  }
}
