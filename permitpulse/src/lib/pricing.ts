import { countyLabel, type CountyInventory } from "./inventory";

export const PER_LEAD_DOLLARS = 0.45;
export const STARTER_MIN_LEADS = 500;
export const EXCLUSIVE_MIN_DOLLARS = 1500;
export const EXCLUSIVE_MAX_DOLLARS = 5000;
export const EXCLUSIVE_PHONE_CEILING = 8040;

export type PackKind = "exclusive" | "starter" | "bundle";
export type LockMode = "exclusive" | "standard";

export type PricedOffer = {
  kind: PackKind;
  leads: number;
  unitPrice: number;
  totalDollars: number;
  totalCents: number;
  label: string;
};

export function dollarsToCents(dollars: number): number {
  return Math.round(dollars * 100);
}

export function exclusivePackPrice(phones: number): number {
  if (phones <= 0) return EXCLUSIVE_MIN_DOLLARS;
  const scaled =
    EXCLUSIVE_MIN_DOLLARS +
    (Math.min(phones, EXCLUSIVE_PHONE_CEILING) / EXCLUSIVE_PHONE_CEILING) *
      (EXCLUSIVE_MAX_DOLLARS - EXCLUSIVE_MIN_DOLLARS);
  const rounded = Math.round(scaled / 50) * 50;
  return Math.min(EXCLUSIVE_MAX_DOLLARS, Math.max(EXCLUSIVE_MIN_DOLLARS, rounded));
}

export function starterPackPrice(leads: number = STARTER_MIN_LEADS): number {
  return Number((Math.max(STARTER_MIN_LEADS, leads) * PER_LEAD_DOLLARS).toFixed(2));
}

export function canSellPhonePack(county: CountyInventory): boolean {
  return (
    (county.trade === "hvac" || county.trade === "solar") &&
    county.availability === "ready" &&
    (county.phones ?? 0) >= 50
  );
}

export function canSellStarter(county: CountyInventory): boolean {
  return canSellPhonePack(county) && (county.phones ?? 0) >= STARTER_MIN_LEADS;
}

export function exclusiveOffer(county: CountyInventory): PricedOffer | null {
  if (!canSellPhonePack(county) || county.phones == null) return null;
  const totalDollars = exclusivePackPrice(county.phones);
  return {
    kind: "exclusive",
    leads: county.phones,
    unitPrice: totalDollars,
    totalDollars,
    totalCents: dollarsToCents(totalDollars),
    label: `Exclusive county pack · ${countyLabel(county)}`,
  };
}

export function checkoutBatchOffer(county: CountyInventory, lockMode: LockMode): PricedOffer | null {
  if (lockMode === "exclusive" || !canSellStarter(county)) return exclusiveOffer(county);
  return starterOffer(county);
}

export function starterOffer(county: CountyInventory, leads: number = STARTER_MIN_LEADS): PricedOffer | null {
  if (!canSellStarter(county) || county.phones == null) return null;
  const quantity = Math.min(county.phones, Math.max(STARTER_MIN_LEADS, Math.floor(leads)));
  const totalDollars = Number((quantity * PER_LEAD_DOLLARS).toFixed(2));
  return {
    kind: quantity === STARTER_MIN_LEADS ? "starter" : "bundle",
    leads: quantity,
    unitPrice: PER_LEAD_DOLLARS,
    totalDollars,
    totalCents: dollarsToCents(totalDollars),
    label:
      quantity === STARTER_MIN_LEADS
        ? `Starter pack · ${quantity} phones · ${countyLabel(county)}`
        : `Custom bundle · ${quantity} phones · ${countyLabel(county)}`,
  };
}

export type CartLineInput = {
  countyId: string;
  kind: PackKind;
  leads: number;
  lockMode: LockMode;
};

export type CartLine = CartLineInput & {
  requestedKind: PackKind;
  requestedLeads: number;
  countyLabel: string;
  trade: CountyInventory["trade"];
  label: string;
  totalCents: number;
  totalDollars: number;
};

export function priceCartLine(county: CountyInventory, input: CartLineInput): CartLine | null {
  if (county.id !== input.countyId) return null;
  const lockMode: LockMode = input.lockMode === "exclusive" ? "exclusive" : "standard";
  const exclusiveOnly = canSellPhonePack(county) && !canSellStarter(county);
  if (lockMode === "exclusive" || exclusiveOnly) {
    const offer = exclusiveOffer(county);
    if (!offer) return null;
    return {
      countyId: county.id,
      kind: "exclusive",
      leads: offer.leads,
      lockMode: "exclusive",
      requestedKind: input.kind,
      requestedLeads: input.leads,
      countyLabel: countyLabel(county),
      trade: county.trade,
      label: offer.label,
      totalCents: offer.totalCents,
      totalDollars: offer.totalDollars,
    };
  }
  const offer = starterOffer(county, input.leads);
  if (!offer) return null;
  return {
    countyId: county.id,
    kind: offer.kind,
    leads: offer.leads,
    lockMode: "standard",
    requestedKind: input.kind,
    requestedLeads: input.leads,
    countyLabel: countyLabel(county),
    trade: county.trade,
    label: offer.label,
    totalCents: offer.totalCents,
    totalDollars: offer.totalDollars,
  };
}

export type RoiResult = {
  projectedJobs: number;
  projectedRevenue: number;
  breakEvenJobs: number;
  paybackMultiple: number;
  headline: string;
};

export function estimateRoi(input: {
  leads: number;
  listCost: number;
  ticket: number;
  closeRatePercent: number;
}): RoiResult {
  const leads = Math.max(0, input.leads);
  const ticket = Math.max(0, input.ticket);
  const closeRate = Math.max(0, input.closeRatePercent) / 100;
  const listCost = Math.max(0, input.listCost);
  const projectedJobs = leads * closeRate;
  const projectedRevenue = projectedJobs * ticket;
  const breakEvenJobs = ticket > 0 ? Math.ceil(listCost / ticket) : 0;
  const paybackMultiple = listCost > 0 ? ticket / listCost : 0;
  let headline = "Enter a job ticket and close rate to see payback.";
  if (ticket > 0 && listCost > 0) {
    if (paybackMultiple >= 1) {
      headline = `1 closed job pays for this list ${paybackMultiple.toFixed(1)}x over.`;
    } else {
      headline = `${breakEvenJobs} closed job${breakEvenJobs === 1 ? "" : "s"} cover the list cost.`;
    }
  }
  return { projectedJobs, projectedRevenue, breakEvenJobs, paybackMultiple, headline };
}
