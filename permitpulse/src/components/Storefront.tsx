"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { SiteHeader } from "./SiteHeader";
import { useCart } from "./cart-context";
import {
  COUNTIES,
  HVAC_MARKET,
  SOLAR_MARKET,
  STATES,
  TRADES,
  countyLabel,
  filterCounties,
  getCounty,
  tradeLabel,
  type CountyInventory,
  type StateCode,
  type TradeId,
} from "@/lib/inventory";
import {
  EXCLUSIVE_PER_LEAD_DOLLARS,
  EXCLUSIVE_VOLUME_TIERS,
  PER_LEAD_DOLLARS,
  canSellPhonePack,
  canSellStarter,
  exclusivePackPrice,
  starterPackPrice,
} from "@/lib/pricing";
import { SAMPLE_COLUMNS, sampleRows } from "@/lib/sample";
import { formatMoney, formatMoneyExact, formatNumber } from "@/lib/format";

type Drawer = "sample" | "cart" | "reserve" | "sample-request" | null;

const emptyContact = { companyName: "", contactName: "", email: "", phone: "" };

export function Storefront() {
  const cart = useCart();
  const [trade, setTrade] = useState<TradeId>("hvac");
  const [state, setState] = useState<StateCode | "ALL">("ALL");
  const [query, setQuery] = useState("");
  const [drawer, setDrawer] = useState<Drawer>(null);
  const [active, setActive] = useState<CountyInventory | null>(null);
  const [notice, setNotice] = useState("");
  const [bundleLeads, setBundleLeads] = useState(500);
  const [contact, setContact] = useState(emptyContact);
  const [reserveNotes, setReserveNotes] = useState("");
  const [formError, setFormError] = useState("");
  const [formOk, setFormOk] = useState("");
  const [bundleCountyId, setBundleCountyId] = useState("hvac-nc-henderson");
  const [showAllCounties, setShowAllCounties] = useState(false);

  const starterCounties = useMemo(
    () => COUNTIES.filter((county) => county.trade === trade && canSellStarter(county)),
    [trade],
  );

  useEffect(() => {
    if (starterCounties.length === 0) return;
    if (!starterCounties.some((county) => county.id === bundleCountyId)) {
      setBundleCountyId(starterCounties[0].id);
    }
  }, [starterCounties, bundleCountyId]);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setDrawer(null);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const counties = useMemo(() => filterCounties({ trade, state, query }), [trade, state, query]);

  useEffect(() => {
    setShowAllCounties(false);
  }, [trade, state, query]);
  const stateOptions = useMemo(
    () => STATES.filter((code) => COUNTIES.some((county) => county.trade === trade && county.state === code)),
    [trade],
  );

  useEffect(() => {
    if (state !== "ALL" && !stateOptions.includes(state)) setState("ALL");
  }, [state, stateOptions]);
  const tradeInfo = TRADES.find((item) => item.id === trade)!;

  function openSample(county: CountyInventory) {
    setActive(county);
    setDrawer("sample");
  }

  function openReserve(county: CountyInventory) {
    setActive(county);
    setFormError("");
    setFormOk("");
    setDrawer("reserve");
  }

  function addCounty(county: CountyInventory, kind: "exclusive" | "starter") {
    const error = cart.addLine(county.id, kind, kind === "starter" ? 500 : county.phones ?? 0);
    setNotice(error ?? `${countyLabel(county)} added to the cart.`);
    if (!error) setDrawer("cart");
  }

  async function submitReserve(kind: "reserve" | "sample-request") {
    if (!active) return;
    setFormError("");
    setFormOk("");
    const endpoint = kind === "reserve" ? "/api/inventory-requests" : "/api/sample-requests";
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...contact, countyId: active.id, notes: reserveNotes }),
    });
    const payload = (await response.json()) as { error?: string };
    if (!response.ok) {
      setFormError(payload.error ?? "Could not save the request.");
      return;
    }
    setFormOk(kind === "reserve" ? "County reservation saved." : "Sample pack request saved.");
    setContact(emptyContact);
  }

  return (
    <div>
      <SiteHeader onOpenCart={() => setDrawer("cart")} />

      <main>
        <section className="shell grid gap-8 py-10 lg:grid-cols-[1.15fr_0.85fr] lg:py-16">
          <div>
            <p className="mb-4 text-xs font-bold uppercase tracking-[0.18em] text-[var(--emerald)]">
              <span className="block sm:inline">Aged permit inventory</span>
              <span className="hidden sm:inline"> · </span>
              <span className="mt-1 block whitespace-nowrap sm:mt-0 sm:inline">HELP Technologies LLC</span>
            </p>
            <h1 className="serif max-w-3xl text-4xl leading-[1.05] tracking-tight md:text-6xl">
              Exclusive homeowner lists built from real county building permits.
            </h1>
            <p className="mt-5 max-w-2xl text-lg leading-8 text-[var(--muted)]">
              10+ Year HVAC, 15+ Year Roofs, Existing Solar — kept in separate trade files. Browse verified
              county counts, inspect a labeled sample, and price a pack before you talk to sales.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <a href="#inventory" className="btn btn-primary">
                Browse county inventory
              </a>
              <a className="btn btn-ghost" href="/api/sample-csv?trade=hvac">
                Download HVAC sample CSV
              </a>
            </div>
            <p className="mt-4 text-sm text-[var(--muted)]">
              Shared leads often run $50–$150 and get sold again. PermitPulse prices verified phone files by the county.
            </p>
          </div>

          <aside className="panel p-5 md:p-6">
            <div className="flex items-center justify-between gap-3">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--amber)]">Live inventory ticker</p>
              <span className={`badge ${trade === "roofing" ? "badge-expanding" : "badge-ready"}`}>
                {trade === "roofing" ? "Reserve" : "Ready now"}
              </span>
            </div>
            {trade === "solar" ? (
              <>
                <h2 className="serif mt-3 text-2xl">{SOLAR_MARKET.name}</h2>
                <dl className="mt-5 grid grid-cols-2 gap-3">
                  <Stat label="Homeowners with phones" value={formatNumber(SOLAR_MARKET.phones)} />
                  <Stat label="Phones on file" value={formatNumber(SOLAR_MARKET.phones)} />
                  <Stat label="County files" value={String(SOLAR_MARKET.counties)} />
                  <Stat label="Batch-ready counties" value={String(SOLAR_MARKET.starterCounties)} />
                </dl>
                <p className="mt-4 text-sm leading-6 text-[var(--muted)]">{SOLAR_MARKET.sourceNote}</p>
              </>
            ) : trade === "roofing" ? (
              <>
                <h2 className="serif mt-3 text-2xl">15+ Year Roofing</h2>
                <p className="mt-4 text-sm leading-6 text-[var(--muted)]">
                  Roofing stays in its own trade file. County counts publish when the 15+ year pull is verified, and those
                  files are open for reservation now.
                </p>
              </>
            ) : (
              <>
                <h2 className="serif mt-3 text-2xl">{HVAC_MARKET.name}</h2>
                <dl className="mt-5 grid grid-cols-2 gap-3">
                  <Stat label="Total verified permits" value={formatNumber(HVAC_MARKET.permits)} />
                  <Stat label="Verified homeowner phones" value={formatNumber(HVAC_MARKET.phones)} />
                  <Stat label="Active counties" value={String(HVAC_MARKET.ringCounties)} />
                  <Stat label="Avg. equipment age" value={HVAC_MARKET.equipmentAgeLabel} />
                </dl>
                <p className="mt-4 text-sm leading-6 text-[var(--muted)]">{HVAC_MARKET.sourceNote}</p>
              </>
            )}
          </aside>
        </section>

        <section className="border-y border-[var(--line)] bg-[rgba(12,26,43,0.7)]">
          <div className="shell grid gap-3 py-4 sm:grid-cols-2 lg:grid-cols-4">
            {trade === "solar" ? (
              <>
                <Ticker label="Cook County, IL" value="11,358 phones" />
                <Ticker label="San Diego County, CA" value="10,113 phones" />
                <Ticker label="District of Columbia" value="9,090 phones" />
                <Ticker label="10-state solar pull" value="118,821 phones · 39 batch counties" />
              </>
            ) : trade === "roofing" ? (
              <>
                <Ticker label="Roofing files" value="Held separate from HVAC and solar" />
                <Ticker label="Age rule" value="15+ year residential roof permits" />
                <Ticker label="Status" value="County files open for reservation" />
                <Ticker label="Checkout" value="Phone packs open after counts are verified" />
              </>
            ) : (
              <>
                <Ticker label="Henderson, NC" value="9,998 permits · 8,040 phones" />
                <Ticker label="Buncombe, NC" value="14,843 permits · 7,140 phones" />
                <Ticker label="Polk, NC" value="239 permits · 181 phones" />
                <Ticker label="Expanding metros" value="Charlotte · Raleigh · Charleston · Jacksonville" />
              </>
            )}
          </div>
        </section>

        <section id="inventory" className="shell py-12">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--emerald)]">County and trade explorer</p>
              <h2 className="serif mt-2 text-3xl md:text-4xl">Inspect the file before you buy it.</h2>
            </div>
            <p className="max-w-md text-sm leading-6 text-[var(--muted)]">{tradeInfo.description}</p>
          </div>

          <div className="mt-6 flex flex-wrap gap-2">
            {TRADES.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`btn ${trade === item.id ? "btn-primary" : "btn-ghost"}`}
                onClick={() => {
                  setTrade(item.id);
                  setNotice("");
                }}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="mt-4 grid gap-3 md:grid-cols-[180px_1fr]">
            <select
              className="field"
              value={state}
              onChange={(event) => setState(event.target.value as StateCode | "ALL")}
              aria-label="Filter by state"
            >
              <option value="ALL">All states</option>
              {stateOptions.map((code) => (
                <option key={code} value={code}>
                  {code}
                </option>
              ))}
            </select>
            <input
              className="field"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search by county"
              aria-label="Search by county"
            />
          </div>

          {notice ? (
            <p
              className={`mt-4 rounded-2xl border px-4 py-3 text-sm ${
                notice.startsWith("Keep ")
                  ? "border-[var(--amber)] text-[var(--amber)]"
                  : "border-[var(--line)] text-[var(--emerald)]"
              }`}
              role="status"
            >
              {notice}
            </p>
          ) : null}

          <div className={`mt-6 grid gap-4 county-catalog${showAllCounties ? " is-expanded" : ""}`}>
            {counties.length === 0 ? (
              <div className="panel p-6 text-[var(--muted)]">No counties match that search in this trade file.</div>
            ) : (
              counties.map((county) => (
                <CountyCard
                  key={county.id}
                  county={county}
                  onSample={() => openSample(county)}
                  onReserve={() => openReserve(county)}
                  onExclusive={() => addCounty(county, "exclusive")}
                  onStarter={() => addCounty(county, "starter")}
                  onBundle={(leads) => {
                    const error = cart.addLine(county.id, "bundle", leads);
                    setNotice(error ?? `${countyLabel(county)} custom bundle added to the cart.`);
                    if (!error) setDrawer("cart");
                  }}
                />
              ))
            )}
            {counties.length > 6 ? (
              <button
                className="btn btn-ghost w-full county-catalog-toggle"
                type="button"
                onClick={() => setShowAllCounties((open) => !open)}
              >
                {showAllCounties ? "Show fewer counties" : counties.length > 12 ? "Show more counties" : "Show all counties"}
              </button>
            ) : null}
          </div>
        </section>

        <section id="builder" className="shell pb-12">
          <div className="panel p-5 md:p-7">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--emerald)]">Pack builder</p>
            <h2 className="serif mt-2 text-3xl">Build the county pack and see the price.</h2>
            <div className="mt-5 grid gap-3 md:grid-cols-2">
              <button
                type="button"
                className={`btn ${cart.lockMode === "standard" ? "btn-primary" : "btn-ghost"}`}
                onClick={() => cart.setLockMode("standard")}
              >
                Standard batch
              </button>
              <button
                type="button"
                className={`btn ${cart.lockMode === "exclusive" ? "btn-primary" : "btn-ghost"}`}
                onClick={() => cart.setLockMode("exclusive")}
              >
                Exclusive lock · 90-day territory hold
              </button>
            </div>
            <PricingGuide />
            <div className="mt-5 flex flex-wrap items-end gap-3">
              <label className="w-full text-sm md:w-auto">
                County file
                <select
                  className="field mt-1 w-full md:w-56"
                  value={starterCounties.some((county) => county.id === bundleCountyId) ? bundleCountyId : ""}
                  onChange={(event) => setBundleCountyId(event.target.value)}
                >
                  {starterCounties.length === 0 ? <option value="">No county file with 500 leads</option> : null}
                  {starterCounties.map((county) => (
                    <option key={county.id} value={county.id}>
                      {countyLabel(county)}
                    </option>
                  ))}
                </select>
              </label>
              <label className="w-full text-sm sm:w-auto">
                Custom bundle size
                <input
                  className="field mt-1 w-full sm:w-40"
                  type="number"
                  min={500}
                  value={bundleLeads}
                  onChange={(event) => setBundleLeads(Number(event.target.value))}
                />
              </label>
              <button
                type="button"
                className="btn btn-ghost"
                disabled={starterCounties.length === 0}
                onClick={() => {
                  const county =
                    starterCounties.find((item) => item.id === bundleCountyId) ?? starterCounties[0];
                  if (!county) return;
                  const leads = Math.max(500, bundleLeads);
                  const error = cart.addLine(county.id, "bundle", leads);
                  setNotice(error ?? `${countyLabel(county)} custom bundle set to ${leads} leads.`);
                  if (!error) setDrawer("cart");
                }}
              >
                Add custom bundle
              </button>
            </div>
          </div>
        </section>

        <section id="method" className="shell grid gap-4 pb-16 md:grid-cols-3">
          <Method
            title="County permits, not scraped guesses"
            body="HVAC files come from residential mechanical permits aged 10 years or more. Solar files come from the 10-state pull, with a phone on every homeowner row. Installer and business phones stay out of the HVAC files."
          />
          <Method
            title="Trades stay separated"
            body="HVAC, roofing, and solar never share a cart or a CSV. A solar permit is not sold as an HVAC change-out lead."
          />
          <Method
            title="Samples are labeled samples"
            body="Preview rows use fictional names and 555 numbers so you can see the CRM columns. Live homeowner records are delivered only after the order is fulfilled."
          />
        </section>
      </main>

      <footer className="border-t border-[var(--line)] py-8">
        <div className="shell flex flex-col gap-2 text-sm text-[var(--muted)] md:flex-row md:justify-between">
          <p>PermitPulse · HELP Technologies LLC</p>
          <p>Checkout records the county batch reservation. No card is charged on this storefront.</p>
        </div>
      </footer>

      {drawer ? (
        <button className="drawer-backdrop" aria-label="Close panel" type="button" onClick={() => setDrawer(null)} />
      ) : null}

      {drawer === "sample" && active ? (
        <aside className="drawer drawer-wide" role="dialog" aria-label="Sample lead preview">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="badge badge-expanding">SAMPLE PREVIEW</p>
              <h3 className="serif mt-3 text-2xl">
                {countyLabel(active)}
              </h3>
              <p className="mt-2 text-sm text-[var(--muted)]">
                {tradeLabel(active.trade)} column structure. Names, addresses, and phones below are fictional placeholders.
              </p>
            </div>
            <button className="btn btn-ghost" type="button" onClick={() => setDrawer(null)}>
              Close
            </button>
          </div>
          <div className="table-wrap sample-table mt-5">
            <table className="data sample-grid">
              <thead>
                <tr>
                  {SAMPLE_COLUMNS.filter((column) => column !== "Record Status").map((column) => (
                    <th key={column}>{column}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {sampleRows(active.trade).map((row) => (
                  <tr key={row["Permit Number"]}>
                    {SAMPLE_COLUMNS.filter((column) => column !== "Record Status").map((column) => (
                      <td key={column}>{row[column]}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="sample-cards mt-5">
            {sampleRows(active.trade).map((row) => (
              <article key={row["Permit Number"]} className="rounded-2xl border border-[var(--line)] p-4">
                <p className="badge badge-expanding">SAMPLE PREVIEW</p>
                <dl className="mt-3 grid gap-2 text-sm">
                  <div>
                    <dt className="text-[var(--muted)]">Owner Name</dt>
                    <dd className="font-semibold">{row["Owner Name"]}</dd>
                  </div>
                  <div>
                    <dt className="text-[var(--muted)]">Street Address</dt>
                    <dd>{row["Street Address"]}</dd>
                  </div>
                  <div>
                    <dt className="text-[var(--muted)]">City/State/ZIP</dt>
                    <dd>{row["City/State/ZIP"]}</dd>
                  </div>
                  <div>
                    <dt className="text-[var(--muted)]">Verified Mobile/Landline</dt>
                    <dd>{row["Verified Mobile/Landline"]}</dd>
                  </div>
                  <div>
                    <dt className="text-[var(--muted)]">Permit Number</dt>
                    <dd>{row["Permit Number"]}</dd>
                  </div>
                  <div>
                    <dt className="text-[var(--muted)]">Permit Issue Date</dt>
                    <dd>{row["Permit Issue Date"]}</dd>
                  </div>
                  <div>
                    <dt className="text-[var(--muted)]">Equipment Age</dt>
                    <dd>{row["Equipment Age"]}</dd>
                  </div>
                  <div>
                    <dt className="text-[var(--muted)]">Trade Type</dt>
                    <dd>{row["Trade Type"]}</dd>
                  </div>
                </dl>
              </article>
            ))}
          </div>
          <div className="mt-5 flex flex-wrap gap-3">
            <a className="btn btn-primary" href={`/api/sample-csv?trade=${active.trade}`}>
              Download sample CSV
            </a>
            <button
              className="btn btn-ghost"
              type="button"
              onClick={() => {
                setFormError("");
                setFormOk("");
                setDrawer("sample-request");
              }}
            >
              Request sample pack
            </button>
          </div>
        </aside>
      ) : null}

      {drawer === "cart" ? (
        <aside className="drawer" role="dialog" aria-label="County pack cart">
          <div className="flex items-center justify-between">
            <h3 className="serif text-2xl">County pack cart</h3>
            <button className="btn btn-ghost" type="button" onClick={() => setDrawer(null)}>
              Close
            </button>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-2">
            <button
              type="button"
              className={`btn ${cart.lockMode === "standard" ? "btn-primary" : "btn-ghost"}`}
              onClick={() => cart.setLockMode("standard")}
            >
              Standard
            </button>
            <button
              type="button"
              className={`btn ${cart.lockMode === "exclusive" ? "btn-primary" : "btn-ghost"}`}
              onClick={() => cart.setLockMode("exclusive")}
            >
              Exclusive lock
            </button>
          </div>
          <div className="mt-5 grid gap-3">
            {cart.lines.length === 0 ? (
              <p className="text-sm text-[var(--muted)]">No county packs yet. Add a ready county file from the explorer.</p>
            ) : (
              cart.lines.map((line) => {
                const county = getCounty(line.countyId);
                const phones = county?.phones ?? line.leads;
                const quantitySteps = [500, 1000, 2500].filter((step) => step < phones);
                return (
                  <div key={line.countyId} className="rounded-2xl border border-[var(--line)] p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-semibold">{line.countyLabel}</p>
                        <p className="mt-1 text-sm text-[var(--muted)]">
                          {tradeLabel(line.trade)} · {line.lockMode === "exclusive" ? "Exclusive lock · 90-day hold" : "Standard leads"}
                        </p>
                      </div>
                      <p className="font-semibold">{formatMoney(line.totalCents)}</p>
                    </div>
                    {line.lockMode === "standard" ? (
                      <div className="mt-3 grid gap-2">
                        <p className="text-sm text-[var(--muted)]">
                          {formatNumber(line.leads)} phones × ${PER_LEAD_DOLLARS.toFixed(2)} = {formatMoney(line.totalCents)}
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {quantitySteps.map((step) => (
                            <button
                              key={step}
                              className={`btn ${line.leads === step ? "btn-primary" : "btn-ghost"}`}
                              type="button"
                              onClick={() => cart.updateQuantity(line.countyId, step)}
                            >
                              {formatNumber(step)}
                            </button>
                          ))}
                          <button
                            className={`btn ${line.leads === phones ? "btn-primary" : "btn-ghost"}`}
                            type="button"
                            onClick={() => cart.updateQuantity(line.countyId, phones)}
                          >
                            All {formatNumber(phones)}
                          </button>
                        </div>
                        <label className="text-sm">
                          Quantity
                          <input
                            className="field mt-1"
                            type="number"
                            min={500}
                            max={phones}
                            value={line.leads}
                            onChange={(event) => cart.updateQuantity(line.countyId, Number(event.target.value))}
                            aria-label={`Quantity for ${line.countyLabel}`}
                          />
                        </label>
                      </div>
                    ) : (
                      <p className="mt-3 text-sm text-[var(--muted)]">
                        {formatNumber(line.leads)} phones × ${EXCLUSIVE_PER_LEAD_DOLLARS.toFixed(2)} = {formatMoney(line.totalCents)}
                      </p>
                    )}
                    <button
                      className="mt-3 inline-flex items-center justify-center rounded-xl px-3 text-[var(--amber)]"
                      style={{ minWidth: 44, minHeight: 36 }}
                      type="button"
                      onClick={() => cart.removeLine(line.countyId)}
                    >
                      Remove
                    </button>
                  </div>
                );
              })
            )}
          </div>
          <div className="mt-5">
            <PricingGuide compact />
          </div>
          <div className="mt-5 flex items-center justify-between">
            <span className="text-[var(--muted)]">Reservation Total</span>
            <strong>{formatMoney(cart.subtotalCents)}</strong>
          </div>
          <Link href="/checkout" className="btn btn-primary mt-4 w-full" onClick={() => setDrawer(null)}>
            Continue to Checkout
          </Link>
        </aside>
      ) : null}

      {(drawer === "reserve" || drawer === "sample-request") && active ? (
        <aside className="drawer" role="dialog" aria-label="County request form">
          <div className="flex items-center justify-between">
            <h3 className="serif text-2xl">{drawer === "reserve" ? "Reserve county inventory" : "Request sample pack"}</h3>
            <button className="btn btn-ghost" type="button" onClick={() => setDrawer(null)}>
              Close
            </button>
          </div>
          <p className="mt-3 text-sm text-[var(--muted)]">
            {countyLabel(active)} · {tradeLabel(active.trade)}
          </p>
          <form
            className="mt-5 grid gap-3"
            onSubmit={(event) => {
              event.preventDefault();
              void submitReserve(drawer === "reserve" ? "reserve" : "sample-request");
            }}
          >
            <ContactFields contact={contact} setContact={setContact} />
            {drawer === "reserve" ? (
              <textarea
                className="field min-h-24"
                placeholder="Delivery notes"
                value={reserveNotes}
                onChange={(event) => setReserveNotes(event.target.value)}
              />
            ) : null}
            {formError ? <p className="text-sm text-[var(--amber)]">{formError}</p> : null}
            {formOk ? <p className="text-sm text-[var(--emerald)]">{formOk}</p> : null}
            <button className="btn btn-primary" type="submit">
              Save request
            </button>
          </form>
        </aside>
      ) : null}
    </div>
  );
}

function CountyCard({
  county,
  onSample,
  onReserve,
  onExclusive,
  onStarter,
  onBundle,
}: {
  county: CountyInventory;
  onSample: () => void;
  onReserve: () => void;
  onExclusive: () => void;
  onStarter: () => void;
  onBundle: (leads: number) => void;
}) {
  const phones = county.phones ?? 0;
  const sellable = canSellPhonePack(county);
  const starter = canSellStarter(county);
  const readyNow = sellable;
  const [customLeads, setCustomLeads] = useState(500);
  return (
    <article className="panel p-5">
      <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-xl font-semibold">
              {countyLabel(county)}
            </h3>
            <span className={`badge ${readyNow ? "badge-ready" : "badge-expanding"}`}>
              {readyNow ? "Ready Now" : "Expanding — Reserve"}
            </span>
          </div>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-[var(--muted)]">{county.note}</p>
        </div>
        <div className="text-sm text-[var(--muted)]">{tradeLabel(county.trade)}</div>
      </div>
      <dl className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat
          label={county.trade === "solar" ? "Homeowner records" : "Total permits"}
          value={county.permits == null ? "—" : formatNumber(county.permits)}
        />
        <Stat
          label={county.trade === "solar" ? "Phones on file" : "Verified homeowner phones"}
          value={county.phones == null ? "—" : formatNumber(county.phones)}
        />
        <Stat
          label="Exclusive county pack"
          value={sellable ? formatMoney(Math.round(exclusivePackPrice(phones) * 100)) : "Reserve"}
        />
        <Stat
          label="Standard leads"
          value={starter ? `${formatMoneyExact(starterPackPrice())} / 500` : "Min. 500 phones"}
        />
      </dl>
      <div className="mt-4 flex flex-wrap gap-2">
        <button className="btn btn-ghost" type="button" onClick={onSample}>
          Inspect sample leads
        </button>
        {sellable ? (
          <button className="btn btn-primary" type="button" onClick={onExclusive}>
            Add exclusive pack
          </button>
        ) : (
          <button className="btn btn-amber" type="button" onClick={onReserve}>
            Reserve county
          </button>
        )}
        {starter ? (
          <button className="btn btn-ghost" type="button" onClick={onStarter}>
            Add 500-lead starter
          </button>
        ) : null}
        {starter ? (
          <label className="flex w-full flex-col gap-2 text-sm sm:w-auto sm:flex-row sm:items-center">
            <span className="whitespace-nowrap text-[var(--muted)]">Custom leads</span>
            <span className="flex items-center gap-2">
              <input
                className="field field-compact"
                type="number"
                min={500}
                max={phones}
                value={customLeads}
                onChange={(event) => setCustomLeads(Number(event.target.value))}
                aria-label={`Custom lead count for ${countyLabel(county)}`}
              />
              <button
                className="btn btn-ghost whitespace-nowrap"
                type="button"
                onClick={() => {
                  const leads = Math.min(phones, Math.max(500, Math.floor(customLeads) || 500));
                  onBundle(leads);
                }}
              >
                Add custom bundle
              </button>
            </span>
          </label>
        ) : null}
      </div>
    </article>
  );
}

function PricingGuide({ compact = false }: { compact?: boolean }) {
  return (
    <div className={compact ? "rounded-2xl border border-[var(--line)] p-4" : "mt-3"}>
      <p className="text-sm leading-6 text-[var(--muted)]">
        Standard leads are ${PER_LEAD_DOLLARS.toFixed(2)} per phone, minimum 500 phones ({formatMoneyExact(starterPackPrice())}).
        Exclusive county lock is ${EXCLUSIVE_PER_LEAD_DOLLARS.toFixed(2)} per phone for the full county file and holds
        that territory for 90 days.
      </p>
      <div className="mt-3 overflow-hidden rounded-2xl border border-[var(--line)]">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-[var(--line)] text-[var(--muted)]">
              <th className="px-3 py-2 font-semibold">Exclusive volume</th>
              <th className="px-3 py-2 font-semibold">Rate</th>
            </tr>
          </thead>
          <tbody>
            {EXCLUSIVE_VOLUME_TIERS.map((tier) => (
              <tr key={tier.label} className="border-b border-[var(--line)] last:border-b-0">
                <td className="px-3 py-2">{tier.label}</td>
                <td className="px-3 py-2">${EXCLUSIVE_PER_LEAD_DOLLARS.toFixed(2)}/phone</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-[var(--line)] bg-[rgba(7,17,28,0.35)] p-3">
      <dt className="stat-label text-xs uppercase tracking-[0.08em] text-[var(--muted)]">{label}</dt>
      <dd className="mt-1 text-lg font-semibold">{value}</dd>
    </div>
  );
}

function Ticker({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs uppercase tracking-[0.12em] text-[var(--muted)]">{label}</p>
      <p className="mt-1 text-sm font-semibold">{value}</p>
    </div>
  );
}

function Method({ title, body }: { title: string; body: string }) {
  return (
    <article className="panel p-5">
      <h3 className="text-lg font-semibold">{title}</h3>
      <p className="mt-2 text-sm leading-6 text-[var(--muted)]">{body}</p>
    </article>
  );
}

export function ContactFields({
  contact,
  setContact,
}: {
  contact: typeof emptyContact;
  setContact: (value: typeof emptyContact) => void;
}) {
  return (
    <>
      <label className="text-sm">
        Company name
        <input
          className="field mt-1"
          autoComplete="organization"
          placeholder="Company name"
          value={contact.companyName}
          onChange={(event) => setContact({ ...contact, companyName: event.target.value })}
          required
        />
      </label>
      <label className="text-sm">
        Contact name
        <input
          className="field mt-1"
          autoComplete="name"
          placeholder="Contact name"
          value={contact.contactName}
          onChange={(event) => setContact({ ...contact, contactName: event.target.value })}
          required
        />
      </label>
      <label className="text-sm">
        Email
        <input
          className="field mt-1"
          type="email"
          autoComplete="email"
          placeholder="Email"
          value={contact.email}
          onChange={(event) => setContact({ ...contact, email: event.target.value })}
          required
        />
      </label>
      <label className="text-sm">
        Phone
        <input
          className="field mt-1"
          type="tel"
          autoComplete="tel"
          placeholder="Phone"
          value={contact.phone}
          onChange={(event) => setContact({ ...contact, phone: event.target.value })}
          required
        />
      </label>
    </>
  );
}
