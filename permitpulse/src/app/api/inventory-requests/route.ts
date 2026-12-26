import { NextResponse } from "next/server";
import { getCounty, tradeLabel } from "@/lib/inventory";
import { sql } from "@/lib/db";
import { cleanText, newId, parseContact } from "@/lib/validation";
import { clientKey, rateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";

export async function POST(request: Request) {
  if (!rateLimit(clientKey(request, "inventory"), 8, 60_000)) {
    return NextResponse.json({ error: "Too many county requests from this connection. Wait a minute and try again." }, { status: 429 });
  }
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Send the request as JSON." }, { status: 400 });
  }
  const contact = parseContact(body);
  if ("error" in contact) return NextResponse.json({ error: contact.error }, { status: 400 });
  const county = getCounty(cleanText(body.countyId, 80));
  if (!county) return NextResponse.json({ error: "Choose a county." }, { status: 400 });
  const notes = cleanText(body.notes, 500);
  const id = newId();
  await sql(
    `insert into inventory_requests (
      id, company_name, contact_name, email, phone, trade, county_id, county_label, notes
    ) values ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
    [
      id,
      contact.companyName,
      contact.contactName,
      contact.email,
      contact.phone,
      tradeLabel(county.trade),
      county.id,
      `${county.county} County, ${county.state}`,
      notes,
    ],
  );
  return NextResponse.json({ id });
}
