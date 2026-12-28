import { countyLabel, type CountyInventory } from "./inventory";

export const PER_LEAD_DOLLARS = 0.45;
export const EXCLUSIVE_PER_LEAD_DOLLARS = 0.75;
export const STARTER_MIN_LEADS = 500;

export const EXCLUSIVE_VOLUME_TIERS = [
  { label: "50–499 phones", minPhones: 50, maxPhones: 499 },
  { label: "500–2,499 phones", minPhones: 500, maxPhones: 2499 },
  { label: "2,500–4,999 phones", minPhones: 2500, maxPhones: 4999 },
  { label: "5,000+ phones", minPhones: 5000, maxPhones: null },
] as const;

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

export function standardLeadPrice(leads: number): number {
  return Number((Math.max(0, leads) * PER_LEAD_DOLLARS).toFixed(2));
}

export function exclusivePackPrice(phones: number): number {
  return Number((Math.max(0, phones) * EXCLUSIVE_PER_LEAD_DOLLARS).toFixed(2));
}

export function starterPackPrice(leads: number = STARTER_MIN_LEADS): number {
  return standardLeadPrice(Math.max(STARTER_MIN_LEADS, leads));
}

export function clampStandardLeads(county: CountyInventory, leads: number): number {
  const phones = county.phones ?? 0;
  const requested = Number.isFinite(leads) ? Math.floor(leads) : STARTER_MIN_LEADS;
  return Math.min(phones, Math.max(STARTER_MIN_LEADS, requested || STARTER_MIN_LEADS));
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
    unitPrice: EXCLUSIVE_PER_LEAD_DOLLARS,
    totalDollars,
    totalCents: dollarsToCents(totalDollars),
    label: `Exclusive county lock · ${countyLabel(county)}`,
  };
}

export function checkoutBatchOffer(county: CountyInventory, lockMode: LockMode): PricedOffer | null {
  if (lockMode === "exclusive" || !canSellStarter(county)) return exclusiveOffer(county);
  return starterOffer(county);
}

export function starterOffer(county: CountyInventory, leads: number = STARTER_MIN_LEADS): PricedOffer | null {
  if (!canSellStarter(county) || county.phones == null) return null;
  const quantity = clampStandardLeads(county, leads);
  const totalDollars = standardLeadPrice(quantity);
  return {
    kind: quantity === STARTER_MIN_LEADS ? "starter" : "bundle",
    leads: quantity,
    unitPrice: PER_LEAD_DOLLARS,
    totalDollars,
    totalCents: dollarsToCents(totalDollars),
    label: `${quantity.toLocaleString("en-US")} phones · ${countyLabel(county)}`,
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
  unitPrice: number;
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
      unitPrice: offer.unitPrice,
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
    requestedLeads: offer.leads,
    countyLabel: countyLabel(county),
    trade: county.trade,
    label: offer.label,
    unitPrice: offer.unitPrice,
    totalCents: offer.totalCents,
    totalDollars: offer.totalDollars,
  };
}
