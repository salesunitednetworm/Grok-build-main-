import { NextResponse } from "next/server";
import type { TradeId } from "@/lib/inventory";
import { sampleCsv, sampleFilename } from "@/lib/sample";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const tradeParam = new URL(request.url).searchParams.get("trade") ?? "hvac";
  const trade: TradeId = tradeParam === "roofing" || tradeParam === "solar" ? tradeParam : "hvac";
  return new NextResponse(sampleCsv(trade), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${sampleFilename(trade)}"`,
      "Cache-Control": "no-store",
    },
  });
}
