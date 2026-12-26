import { NextResponse } from "next/server";
import { getOrder } from "@/lib/desk";

export const runtime = "nodejs";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }
  const order = await getOrder(id);
  if (!order) return NextResponse.json({ error: "Order not found." }, { status: 404 });
  return NextResponse.json({
    id: order.id,
    orderNumber: order.order_number,
    createdAt: order.created_at,
    companyName: order.company_name,
    contactName: order.contact_name,
    email: order.email,
    phone: order.phone,
    trade: order.trade,
    lockMode: order.lock_mode,
    items: JSON.parse(order.items_json) as unknown,
    subtotalCents: order.subtotal_cents,
    notes: order.notes,
    status: order.status,
  });
}
