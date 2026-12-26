import { sql } from "./db";

export type OrderRow = {
  id: string;
  order_number: string;
  created_at: string;
  company_name: string;
  contact_name: string;
  email: string;
  phone: string;
  trade: string;
  lock_mode: string;
  items_json: string;
  subtotal_cents: number;
  notes: string;
  status: string;
};

export type RequestRow = {
  id: string;
  created_at: string;
  company_name: string;
  contact_name: string;
  email: string;
  phone: string;
  trade: string;
  county_id: string;
  county_label: string;
  notes?: string;
  status: string;
};

export async function listDesk() {
  const [orders, samples, inventory] = await Promise.all([
    sql<OrderRow>("select * from orders order by created_at desc limit 200"),
    sql<RequestRow>("select * from sample_requests order by created_at desc limit 200"),
    sql<RequestRow>("select * from inventory_requests order by created_at desc limit 200"),
  ]);
  return { orders, samples, inventory };
}

export async function getOrder(id: string): Promise<OrderRow | null> {
  const rows = await sql<OrderRow>("select * from orders where id = $1", [id]);
  return rows[0] ?? null;
}

export async function deleteOrder(id: string): Promise<boolean> {
  const rows = await sql<{ id: string }>("delete from orders where id = $1 returning id", [id]);
  return rows.length > 0;
}

export async function deleteSampleRequest(id: string): Promise<boolean> {
  const rows = await sql<{ id: string }>("delete from sample_requests where id = $1 returning id", [id]);
  return rows.length > 0;
}
