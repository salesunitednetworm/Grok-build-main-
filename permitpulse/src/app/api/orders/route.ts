import { NextResponse } from "next/server";
import { countyLabel, getCounty, tradeLabel, type TradeId } from "@/lib/inventory";
import { priceCartLine, type CartLineInput, type LockMode } from "@/lib/pricing";
import { sql } from "@/lib/db";
import { cleanText, newId, newOrderNumber, parseContact } from "@/lib/validation";
import { clientKey, rateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";

const TRADES = new Set(["hvac", "roofing", "solar"]);

export async function POST(request: Request) {
  if (!rateLimit(clientKey(request, "orders"), 8, 60_000)) {
    return NextResponse.json({ error: "Too many orders from this connection. Wait a minute and try again." }, { status: 429 });
  }
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Send the order as JSON." }, { status: 400 });
  }

  const contact = parseContact(body);
  if ("error" in contact) return NextResponse.json({ error: contact.error }, { status: 400 });

  const trade = cleanText(body.trade, 20) as TradeId;
  if (!TRADES.has(trade)) return NextResponse.json({ error: "Choose a trade." }, { status: 400 });

  const lockMode: LockMode = body.lockMode === "exclusive" ? "exclusive" : "standard";
  const rawItems = Array.isArray(body.items) ? body.items : [];
  if (rawItems.length === 0 || rawItems.length > 25) {
    return NextResponse.json({ error: "Add at least one county pack to the cart." }, { status: 400 });
  }

  const priced = [];
  for (const raw of rawItems) {
    if (!raw || typeof raw !== "object") {
      return NextResponse.json({ error: "Cart items are invalid." }, { status: 400 });
    }
    const item = raw as Record<string, unknown>;
    const countyId = cleanText(item.countyId, 80);
    const county = getCounty(countyId);
    if (!county || county.trade !== trade) {
      return NextResponse.json({ error: "One cart item is not in the selected trade file." }, { status: 400 });
    }
    const input: CartLineInput = {
      countyId,
      kind: item.kind === "exclusive" ? "exclusive" : item.kind === "bundle" ? "bundle" : "starter",
      leads: typeof item.leads === "number" ? item.leads : Number(item.leads),
      lockMode: item.lockMode === "exclusive" || lockMode === "exclusive" ? "exclusive" : "standard",
    };
    const line = priceCartLine(county, input);
    if (!line) {
      return NextResponse.json(
        { error: `${countyLabel(county)} cannot be sold as a phone pack yet. Reserve it instead.` },
        { status: 400 },
      );
    }
    priced.push(line);
  }

  const subtotal = priced.reduce((sum, line) => sum + line.totalCents, 0);
  const id = newId();
  const orderNumber = newOrderNumber();
  const notes = cleanText(body.notes, 500);

  await sql(
    `insert into orders (
      id, order_number, company_name, contact_name, email, phone, trade, lock_mode, items_json, subtotal_cents, notes
    ) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)`,
    [
      id,
      orderNumber,
      contact.companyName,
      contact.contactName,
      contact.email,
      contact.phone,
      tradeLabel(trade),
      lockMode,
      JSON.stringify(priced),
      subtotal,
      notes,
    ],
  );

  return NextResponse.json({ id, orderNumber });
}
