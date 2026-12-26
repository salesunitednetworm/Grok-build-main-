"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { SiteHeader } from "./SiteHeader";
import { formatMoney } from "@/lib/format";
import type { OrderRow, RequestRow } from "@/lib/desk";

type Desk = {
  orders: OrderRow[];
  samples: RequestRow[];
  inventory: RequestRow[];
};

type DeskEntry = {
  id: string;
  cells: string[];
};

export function AdminDesk({
  unlocked,
  demoEnabled,
  keyRequired,
  initialDesk,
}: {
  unlocked: boolean;
  demoEnabled: boolean;
  keyRequired: boolean;
  initialDesk: Desk | null;
}) {
  const [passcode, setPasscode] = useState("");
  const [error, setError] = useState("");
  const [desk, setDesk] = useState<Desk | null>(initialDesk);
  const [open, setOpen] = useState(unlocked);

  async function refreshDesk() {
    const deskResponse = await fetch("/api/admin/desk");
    const nextDesk = (await deskResponse.json()) as Desk & { error?: string };
    if (!deskResponse.ok) {
      setError(nextDesk.error ?? "Could not load requests.");
      return false;
    }
    setDesk(nextDesk);
    return true;
  }

  async function unlock(demo: boolean) {
    setError("");
    const response = await fetch("/api/admin/session", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(demo ? { demo: true } : { passcode }),
    });
    const payload = (await response.json()) as { error?: string };
    if (!response.ok) {
      setError(payload.error ?? "Could not open the seller desk.");
      return;
    }
    if (await refreshDesk()) setOpen(true);
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    await unlock(false);
  }

  async function logout() {
    await fetch("/api/admin/session", { method: "DELETE" });
    setOpen(false);
    setDesk(null);
  }

  async function removeRow(kind: "orders" | "sample-requests", id: string, label: string) {
    const confirmed = window.confirm(`Delete ${label}? This cannot be undone.`);
    if (!confirmed) return;
    setError("");
    const response = await fetch(`/api/admin/${kind}/${id}`, { method: "DELETE" });
    const payload = (await response.json()) as { error?: string };
    if (!response.ok) {
      setError(payload.error ?? "Could not delete that row.");
      return;
    }
    await refreshDesk();
  }

  return (
    <div>
      <SiteHeader />
    <main className="shell py-10" style={{ overflowX: "hidden" }}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--emerald)]">Seller desk</p>
          <h1 className="serif mt-2 text-4xl">Incoming buyer requests</h1>
        </div>
        <Link href="/" className="btn btn-ghost">
          Back to storefront
        </Link>
      </div>

      {!open ? (
        <section className="panel mt-8 max-w-xl p-5 md:p-7">
          <p className="text-sm leading-6 text-[var(--muted)]">
            Buyer orders, sample requests, and county reservations stay on this desk. The public storefront does not list
            them.
          </p>
          {demoEnabled ? (
            <button className="btn btn-primary mt-5" type="button" onClick={() => void unlock(true)}>
              Open demo seller desk
            </button>
          ) : null}
          {keyRequired ? (
            <form className="mt-5 grid gap-3" onSubmit={onSubmit}>
              <input
                className="field"
                type="password"
                placeholder="Seller key"
                value={passcode}
                onChange={(event) => setPasscode(event.target.value)}
              />
              <button className="btn btn-primary" type="submit">
                Unlock seller desk
              </button>
            </form>
          ) : null}
          {!demoEnabled && !keyRequired ? (
            <p className="mt-4 text-sm text-[var(--amber)]">Seller desk is locked until the seller key is set.</p>
          ) : null}
          {error ? <p className="mt-3 text-sm text-[var(--amber)]">{error}</p> : null}
        </section>
      ) : (
        <div className="mt-8 grid gap-6">
          <button className="btn btn-ghost w-fit" type="button" onClick={() => void logout()}>
            Lock desk
          </button>
          {error ? <p className="text-sm text-[var(--amber)]">{error}</p> : null}
          <DeskTable
            title="Buyer orders"
            empty="No orders yet."
            rows={(desk?.orders ?? []).map((order) => ({
              id: order.id,
              cells: [
                order.order_number,
                order.company_name,
                order.contact_name,
                order.email,
                order.trade,
                formatMoney(order.subtotal_cents),
                new Date(order.created_at).toLocaleString(),
              ],
            }))}
            headers={["Order", "Company", "Contact", "Email", "Trade", "Total", "Received"]}
            onDelete={(row) => void removeRow("orders", row.id, `order ${row.cells[0]}`)}
          />
          <DeskTable
            title="Sample pack requests"
            empty="No sample requests yet."
            rows={(desk?.samples ?? []).map((row) => ({
              id: row.id,
              cells: [
                row.company_name,
                row.contact_name,
                row.email,
                row.trade,
                row.county_label,
                new Date(row.created_at).toLocaleString(),
              ],
            }))}
            headers={["Company", "Contact", "Email", "Trade", "County", "Received"]}
            onDelete={(row) => void removeRow("sample-requests", row.id, `the sample request from ${row.cells[0]}`)}
          />
          <DeskTable
            title="County reservation requests"
            empty="No county reservations yet."
            rows={(desk?.inventory ?? []).map((row) => ({
              id: row.id,
              cells: [
                row.company_name,
                row.contact_name,
                row.email,
                row.trade,
                row.county_label,
                row.notes || "—",
                new Date(row.created_at).toLocaleString(),
              ],
            }))}
            headers={["Company", "Contact", "Email", "Trade", "County", "Notes", "Received"]}
          />
        </div>
      )}
    </main>
    </div>
  );
}

function DeskTable({
  title,
  headers,
  rows,
  empty,
  onDelete,
}: {
  title: string;
  headers: string[];
  rows: DeskEntry[];
  empty: string;
  onDelete?: (row: DeskEntry) => void;
}) {
  const columns = onDelete ? [...headers, "Actions"] : headers;
  return (
    <section className="panel p-5">
      <h2 className="text-xl font-semibold">{title}</h2>
      {rows.length === 0 ? (
        <p className="mt-3 text-sm text-[var(--muted)]">{empty}</p>
      ) : (
        <>
          <div className="table-wrap desk-table mt-4">
            <table className="data">
              <thead>
                <tr>
                  {columns.map((header) => (
                    <th key={header}>{header}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={`${title}-${row.id}`}>
                    {row.cells.map((cell, cellIndex) => (
                      <td key={`${title}-${row.id}-${cellIndex}`}>{cell}</td>
                    ))}
                    {onDelete ? (
                      <td>
                        <button className="btn btn-amber" type="button" onClick={() => onDelete(row)}>
                          Delete
                        </button>
                      </td>
                    ) : null}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="desk-cards mt-4">
            {rows.map((row) => (
              <article key={`${title}-card-${row.id}`} className="rounded-2xl border border-[var(--line)] p-4">
                <dl className="grid gap-2 text-sm">
                  {headers.map((header, cellIndex) => (
                    <div key={`${title}-${row.id}-${header}`}>
                      <dt className="text-[var(--muted)]">{header}</dt>
                      <dd className="font-semibold break-words">{row.cells[cellIndex]}</dd>
                    </div>
                  ))}
                </dl>
                {onDelete ? (
                  <button className="btn btn-amber mt-3" type="button" onClick={() => onDelete(row)}>
                    Delete
                  </button>
                ) : null}
              </article>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
