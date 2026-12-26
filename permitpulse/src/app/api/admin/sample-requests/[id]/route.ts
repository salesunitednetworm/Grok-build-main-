import { NextResponse } from "next/server";
import { isSellerAuthenticated } from "@/lib/admin-auth";
import { deleteSampleRequest } from "@/lib/desk";

export const runtime = "nodejs";

export async function DELETE(_request: Request, context: { params: Promise<{ id: string }> }) {
  if (!(await isSellerAuthenticated())) {
    return NextResponse.json({ error: "Seller desk is locked." }, { status: 401 });
  }
  const { id } = await context.params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) {
    return NextResponse.json({ error: "Sample request not found." }, { status: 404 });
  }
  const deleted = await deleteSampleRequest(id);
  if (!deleted) return NextResponse.json({ error: "Sample request not found." }, { status: 404 });
  return NextResponse.json({ ok: true });
}
