"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { SiteHeader } from "@/components/SiteHeader";
import { ContactFields } from "@/components/Storefront";
import { useCart } from "@/components/cart-context";
import { formatMoney, formatNumber } from "@/lib/format";
import { COUNTIES, TRADES, countyLabel, tradeLabel, type TradeId } from "@/lib/inventory";
import { canSellPhonePack, checkoutBatchOffer } from "@/lib/pricing";

const emptyContact = { companyName: "", contactName: "", email: "", phone: "" };

export default function CheckoutPage() {
  const cart = useCart();
  const router = useRouter();
  const [contact, setContact] = useState(emptyContact);
  const [notes, setNotes] = useState("");
  const [trade, setTrade] = useState<TradeId>("hvac");
  const [countyQuery, setCountyQuery] = useState("");
  const [countyChoice, setCountyChoice] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!cart.ready) return;
    const cartTrade = cart.lines[0]?.trade;
    if (cartTrade) setTrade(cartTrade);
  }, [cart.ready, cart.lines]);

  const availableCounties = useMemo(() => {
    const query = countyQuery.trim().toLowerCase();
    const selected = new Set(cart.lines.map((line) => line.countyId));
    return COUNTIES.filter((county) => {
      if (county.trade !== trade || !canSellPhonePack(county) || selected.has(county.id)) return false;
      if (!query) return true;
      return countyLabel(county).toLowerCase().includes(query) || county.county.toLowerCase().includes(query);
    }).sort((a, b) => (b.phones ?? 0) - (a.phones ?? 0) || a.county.localeCompare(b.county));
  }, [cart.lines, countyQuery, trade]);

  function changeTrade(next: TradeId) {
    if (cart.lines.length > 0 && cart.lines[0]?.trade !== next) cart.clear();
    setTrade(next);
    setCountyChoice("");
    setCountyQuery("");
    setError("");
  }

  function addBatch() {
    const county = COUNTIES.find((item) => item.id === countyChoice);
    if (!county) {
      setError("Choose a county batch to add.");
      return;
    }
    const offer = checkoutBatchOffer(county, cart.lockMode);
    if (!offer) {
      setError("That county is not available as a phone pack yet.");
      return;
    }
    const message = cart.addLine(county.id, offer.kind, offer.leads);
    if (message) {
      setError(message);
      return;
    }
    setCountyChoice("");
    setError("");
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError("");
    if (cart.lines.length === 0) {
      setError("Add at least one county batch before reserving.");
      return;
    }
    setSaving(true);
    const response = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...contact,
        notes,
        trade: cart.lines[0]?.trade,
        lockMode: cart.lockMode,
        items: cart.lines.map((line) => ({
          countyId: line.countyId,
          kind: line.kind,
          leads: line.leads,
          lockMode: line.lockMode,
        })),
      }),
    });
    const payload = (await response.json()) as { id?: string; error?: string };
    setSaving(false);
    if (!response.ok || !payload.id) {
      setError(payload.error ?? "Could not save the reservation.");
      return;
    }
    cart.clear();
    router.push(`/confirmation/${payload.id}`);
  }

  return (
    <div>
      <SiteHeader />
      <main className="shell grid gap-6 py-10 lg:grid-cols-[1.1fr_0.9fr]">
        <section className="panel p-5 md:p-7">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--emerald)]">Checkout</p>
          <h1 className="serif mt-2 text-4xl">Reserve the pack in one pass.</h1>
          <p className="mt-3 text-sm leading-6 text-[var(--muted)]">
            Choose a trade and county batch, then send the reservation. No payment is collected here.
          </p>
          <form className="mt-6 grid gap-3" onSubmit={onSubmit}>
            <ContactFields contact={contact} setContact={setContact} />
            <label className="text-sm">
              Trade
              <select
                className="field mt-1"
                value={trade}
                onChange={(event) => changeTrade(event.target.value as TradeId)}
                aria-label="Trade"
              >
                {TRADES.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.label}
                  </option>
                ))}
              </select>
            </label>
            <div className="text-sm">
              <p>Selected counties</p>
              {cart.lines.length > 0 ? (
                <ul className="mt-2 flex flex-wrap gap-2">
                  {cart.lines.map((line) => (
                    <li
                      key={line.countyId}
                      className="inline-flex items-center gap-2 rounded-full border border-[var(--line)] bg-[rgba(7,17,28,0.45)] px-3 py-2"
                    >
                      <span>
                        {line.countyLabel} · {formatNumber(line.leads)} phones · {formatMoney(line.totalCents)}
                      </span>
                      <button
                        className="text-[var(--amber)]"
                        type="button"
                        onClick={() => cart.removeLine(line.countyId)}
                        aria-label={`Remove ${line.countyLabel}`}
                      >
                        Remove
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 text-[var(--muted)]">No county batches selected yet.</p>
              )}
              <label className="mt-3 block">
                Search counties
                <input
                  className="field mt-1"
                  value={countyQuery}
                  onChange={(event) => setCountyQuery(event.target.value)}
                  placeholder="Search by county"
                  aria-label="Search counties"
                />
              </label>
              <div className="mt-3 grid gap-2 sm:grid-cols-[1fr_auto]">
                <select
                  className="field"
                  value={availableCounties.some((county) => county.id === countyChoice) ? countyChoice : ""}
                  onChange={(event) => setCountyChoice(event.target.value)}
                  aria-label="County batch"
                >
                  <option value="">
                    {availableCounties.length === 0
                      ? `No ${tradeLabel(trade)} batches available`
                      : "Choose a county batch"}
                  </option>
                  {availableCounties.map((county) => {
                    const offer = checkoutBatchOffer(county, cart.lockMode);
                    if (!offer) return null;
                    return (
                      <option key={county.id} value={county.id}>
                        {countyLabel(county)} — {formatNumber(offer.leads)} phones ({formatMoney(offer.totalCents)})
                      </option>
                    );
                  })}
                </select>
                <button className="btn btn-primary" type="button" onClick={addBatch} disabled={!countyChoice}>
                  + Add batch
                </button>
              </div>
            </div>
            <label className="text-sm">
              Delivery notes
              <textarea
                className="field mt-1 min-h-24"
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
              />
            </label>
            {error ? <p className="text-sm text-[var(--amber)]">{error}</p> : null}
            <button className="btn btn-primary" type="submit" disabled={saving || cart.lines.length === 0}>
              {saving ? "Saving reservation…" : "Reserve Batch"}
            </button>
          </form>
          <p className="mt-4 text-sm text-[var(--muted)]">
            Prefer to browse first?{" "}
            <Link href="/#inventory" className="text-[var(--emerald)]">
              Browse county inventory
            </Link>
          </p>
        </section>
        <aside className="panel h-fit p-5 md:p-7">
          <h2 className="text-xl font-semibold">Itemized receipt</h2>
          <p className="mt-2 text-sm text-[var(--muted)]">
            {cart.lockMode === "exclusive" ? "Exclusive lock · 90-day territory hold" : "Standard batch"}
          </p>
          <div className="mt-4 grid gap-3">
            {cart.lines.length === 0 ? (
              <p className="text-sm text-[var(--muted)]">Add a county batch to see the reservation total.</p>
            ) : (
              cart.lines.map((line) => (
                <div key={line.countyId} className="flex justify-between gap-3 border-b border-[var(--line)] pb-3 text-sm">
                  <span>
                    {line.label}
                    <span className="mt-1 block text-[var(--muted)]">
                      {tradeLabel(line.trade)} · {formatNumber(line.leads)} phones
                    </span>
                  </span>
                  <strong>{formatMoney(line.totalCents)}</strong>
                </div>
              ))
            )}
          </div>
          <div className="mt-4 flex justify-between">
            <span>Reservation Total</span>
            <strong>{formatMoney(cart.subtotalCents)}</strong>
          </div>
        </aside>
      </main>
    </div>
  );
}
