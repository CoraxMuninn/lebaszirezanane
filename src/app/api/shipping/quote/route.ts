import { NextResponse } from "next/server";
import { calculateShippingQuote } from "@/lib/shipping";

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const province = params.get("province") ?? "";
  const subtotal = Number(params.get("subtotal") ?? 0);
  if (!Number.isFinite(subtotal) || subtotal < 0) {
    return NextResponse.json({ error: "مبلغ سبد خرید معتبر نیست." }, { status: 400 });
  }
  try {
    const quote = await calculateShippingQuote(province, Math.round(subtotal));
    return NextResponse.json({ quote }, { headers: { "Cache-Control": "private, no-store" } });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "محاسبه ارسال ناموفق بود." }, { status: 400 });
  }
}
