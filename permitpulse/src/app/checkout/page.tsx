"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { SiteHeader } from "@/components/SiteHeader";
import { ContactFields } from "@/components/Storefront";
import { useCart } from "@/components/cart-context";
import { formatMoney, formatNumber } from "@/lib/format";
import { tradeLabel } from "@/lib/inventory";

const emptyContact = { companyName: "", contactName: "", email: "", phone: "" };

export default function CheckoutPage() {
  const cart = useCart();
  const router = useRouter();
  const [contact, setContact] = useState(emptyContact);
  const [notes, setNotes] = useState("");
  const trade = cart.lines[0]?.trade;
  const selectedCounties = cart.lines.map((line) => line.countyLabel).join("; ");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError("");
    if (cart.lines.length === 0) {
      setError("Add a county pack before checkout.");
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
      setError(payload.error ?? "Could not save the order.");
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
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--emerald)]">Demo checkout</p>
          <h1 className="serif mt-2 text-4xl">Reserve the pack in one pass.</h1>
          <p className="mt-3 text-sm leading-6 text-[var(--muted)]">
            This checkout saves the order for the seller desk and opens an instant confirmation. No payment is collected
            here.
          </p>
          <form className="mt-6 grid gap-3" onSubmit={onSubmit}>
            <ContactFields contact={contact} setContact={setContact} />
            <label className="text-sm">
              Trade
              <input className="field mt-1" value={trade ? tradeLabel(trade) : ""} readOnly />
            </label>
            <label className="text-sm">
              Selected counties
              <input className="field mt-1" value={selectedCounties} readOnly />
            </label>
            <label className="text-sm">
              Delivery notes
              <textarea
                className="field mt-1 min-h-24"
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
              />
            </label>
            {error ? <p className="text-sm text-[var(--amber)]">{error}</p> : null}
            <button className="btn btn-primary" type="submit" disabled={saving}>
              {saving ? "Saving order…" : "Place demo order"}
            </button>
          </form>
        </section>
        <aside className="panel h-fit p-5 md:p-7">
          <h2 className="text-xl font-semibold">Itemized receipt</h2>
          <p className="mt-2 text-sm text-[var(--muted)]">
            {cart.lockMode === "exclusive" ? "Exclusive lock · 90-day territory hold" : "Standard batch"}
          </p>
          <div className="mt-4 grid gap-3">
            {cart.lines.length === 0 ? (
              <p className="text-sm text-[var(--muted)]">
                Cart is empty. <Link href="/">Return to inventory</Link>.
              </p>
            ) : (
              cart.lines.map((line) => (
                <div key={line.countyId} className="flex justify-between gap-3 border-b border-[var(--line)] pb-3 text-sm">
                  <span>
                    {line.label}
                    <span className="mt-1 block text-[var(--muted)]">{formatNumber(line.leads)} phones</span>
                  </span>
                  <strong>{formatMoney(line.totalCents)}</strong>
                </div>
              ))
            )}
          </div>
          <div className="mt-4 flex justify-between">
            <span>Total</span>
            <strong>{formatMoney(cart.subtotalCents)}</strong>
          </div>
        </aside>
      </main>
    </div>
  );
}
