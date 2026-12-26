import { NextResponse } from "next/server";
import { isSellerAuthenticated } from "@/lib/admin-auth";
import { listDesk } from "@/lib/desk";

export const runtime = "nodejs";

export async function GET() {
  if (!(await isSellerAuthenticated())) {
    return NextResponse.json({ error: "Seller desk is locked." }, { status: 401 });
  }
  const desk = await listDesk();
  return NextResponse.json(desk);
}
