import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/SiteHeader";
import { getOrder } from "@/lib/desk";
import { formatMoney, formatNumber } from "@/lib/format";
import type { CartLine } from "@/lib/pricing";

export const dynamic = "force-dynamic";

export default async function ConfirmationPage({ params }: { params: Promise<{ orderId: string }> }) {
  const { orderId } = await params;
  const order = await getOrder(orderId);
  if (!order) notFound();
  const items = JSON.parse(order.items_json) as CartLine[];
  const trade = order.trade.toLowerCase().includes("solar")
    ? "solar"
    : order.trade.toLowerCase().includes("roof")
      ? "roofing"
      : "hvac";

  return (
    <div>
      <SiteHeader />
      <main className="shell py-12">
      <p className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--emerald)]">Order confirmation</p>
      <h1 className="serif mt-2 text-4xl">Reservation received.</h1>
      <p className="mt-3 text-[var(--muted)]">
        Your county batch reservation is locked in. HELP Technologies LLC will send your invoice and delivery confirmation.
        Order {order.order_number} is saved. Download the sample CSV now to confirm the CRM columns. Live
        homeowner records are delivered only after the order is fulfilled.
      </p>
      <section className="panel mt-8 p-5 md:p-7">
        <div className="grid gap-3 md:grid-cols-2">
          <p>
            <span className="muted block text-sm">Company</span>
            {order.company_name}
          </p>
          <p>
            <span className="muted block text-sm">Contact</span>
            {order.contact_name}
          </p>
          <p>
            <span className="muted block text-sm">Email</span>
            {order.email}
          </p>
          <p>
            <span className="muted block text-sm">Phone</span>
            {order.phone}
          </p>
          <p>
            <span className="muted block text-sm">Trade</span>
            {order.trade}
          </p>
          <p>
            <span className="muted block text-sm">Selected counties</span>
            {items.map((item) => item.countyLabel).join("; ")}
          </p>
        </div>
        <h2 className="mt-6 text-xl font-semibold">Itemized receipt</h2>
        <div className="mt-4 grid gap-3">
          {items.map((item) => (
            <div key={item.countyId} className="flex justify-between gap-3 border-b border-[var(--line)] pb-3">
              <span>
                {item.label}
                <span className="muted mt-1 block text-sm">
                  {formatNumber(item.leads)} phones
                  {item.unitPrice ? ` × $${item.unitPrice.toFixed(2)}` : ""}
                </span>
              </span>
              <strong>{formatMoney(item.totalCents)}</strong>
            </div>
          ))}
        </div>
        <div className="mt-4 flex justify-between text-lg">
          <span>Reservation Total</span>
          <strong>{formatMoney(order.subtotal_cents)}</strong>
        </div>
        <div className="mt-6 flex flex-wrap gap-3">
          <a className="btn btn-primary" href={`/api/sample-csv?trade=${trade}`}>
            Download sample CSV
          </a>
          <Link className="btn btn-ghost" href="/">
            Back to inventory
          </Link>
        </div>
      </section>
      </main>
    </div>
  );
}
