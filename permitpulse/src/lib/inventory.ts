export type TradeId = "hvac" | "roofing" | "solar";
export type StateCode = "SC" | "NC" | "FL" | "GA" | "TX";
export type Availability = "ready" | "expanding";

export type TradeInfo = {
  id: TradeId;
  label: string;
  shortLabel: string;
  ageRule: string;
  description: string;
};

export type CountyInventory = {
  id: string;
  county: string;
  state: StateCode;
  trade: TradeId;
  permits: number | null;
  phones: number | null;
  availability: Availability;
  ringCounty: boolean;
  note: string;
};

export const TRADES: TradeInfo[] = [
  {
    id: "hvac",
    label: "10+ Yr HVAC",
    shortLabel: "HVAC",
    ageRule: "Residential mechanical permits issued on or before Dec 18, 2016",
    description:
      "Aged residential HVAC and mechanical permits only. Solar, battery, and roofing records stay in their own trade files.",
  },
  {
    id: "roofing",
    label: "15+ Yr Roofing",
    shortLabel: "Roofing",
    ageRule: "Residential roof permits aged 15 years or more",
    description:
      "Roofing inventory is held separately from HVAC and solar. County files open for reservation while the 15+ year pull is completed.",
  },
  {
    id: "solar",
    label: "Existing Solar",
    shortLabel: "Solar",
    ageRule: "Existing residential solar and solar-plus-battery permits",
    description:
      "Existing solar permit records only. These files are never mixed with HVAC change-out inventory.",
  },
];

export const STATES: StateCode[] = ["SC", "NC", "FL", "GA", "TX"];

export const HVAC_MARKET = {
  name: "Pickens 30-Mile 10+ Year Residential HVAC",
  permits: 32592,
  phones: 18025,
  ringCounties: 15,
  equipmentAgeLabel: "10+ yrs",
  asOf: "December 2026",
  borderPermits: 18,
  borderPhones: 0,
  sourceNote:
    "Verified aggregate from the Pickens 30-mile residential HVAC pull. Henderson County contributes 9,998 permits and 8,040 verified phones. Polk County contributes 239 permits and 181 verified phones. The remaining pulled file is 22,355 permits and 9,804 verified phones.",
};

const hvacReady: Array<Omit<CountyInventory, "trade" | "availability" | "ringCounty">> = [
  {
    id: "hvac-nc-henderson",
    county: "Henderson",
    state: "NC",
    permits: 9998,
    phones: 8040,
    note: "Verified county file. 9,998 residential HVAC permits and 8,040 verified homeowner phones.",
  },
  {
    id: "hvac-nc-buncombe",
    county: "Buncombe",
    state: "NC",
    permits: 14843,
    phones: 7140,
    note: "Verified county file covering Buncombe County, the City of Asheville, and Weaverville mechanical permits.",
  },
  {
    id: "hvac-nc-transylvania",
    county: "Transylvania",
    state: "NC",
    permits: 3976,
    phones: 1201,
    note: "Verified county file. County permitting covers Brevard and Rosman.",
  },
  {
    id: "hvac-nc-macon",
    county: "Macon",
    state: "NC",
    permits: 2483,
    phones: 862,
    note: "Verified county file covering Macon County, Franklin, and Highlands.",
  },
  {
    id: "hvac-sc-greenville",
    county: "Greenville",
    state: "SC",
    permits: 594,
    phones: 425,
    note: "Verified file: 576 City of Greer residential HVAC permits matched to Greenville County parcels, plus 18 Greer permits whose county parcel could not be resolved. Those 18 carry 0 verified phones.",
  },
  {
    id: "hvac-sc-spartanburg",
    county: "Spartanburg",
    state: "SC",
    permits: 244,
    phones: 175,
    note: "Verified City of Greer residential HVAC permits matched to Spartanburg County parcels.",
  },
  {
    id: "hvac-nc-polk",
    county: "Polk",
    state: "NC",
    permits: 239,
    phones: 181,
    note: "Verified county file. 239 residential HVAC permits and 181 verified homeowner phones.",
  },
  {
    id: "hvac-nc-rutherford",
    county: "Rutherford",
    state: "NC",
    permits: 207,
    phones: 1,
    note: "Verified county file. 207 permits and 1 verified phone are on record, so this county is reserved until the phone match is complete.",
  },
  {
    id: "hvac-nc-jackson",
    county: "Jackson",
    state: "NC",
    permits: 8,
    phones: 0,
    note: "Verified county file. 8 aged residential HVAC permits are on record and no verified homeowner phones have been matched yet.",
  },
];

const hvacExpandingRing: Array<Omit<CountyInventory, "trade" | "availability" | "ringCounty" | "permits" | "phones">> = [
  {
    id: "hvac-sc-pickens",
    county: "Pickens",
    state: "SC",
    note: "In the Pickens 30-mile ring. Public portals reviewed for this pull did not yield 10+ year residential HVAC permits.",
  },
  {
    id: "hvac-sc-oconee",
    county: "Oconee",
    state: "SC",
    note: "In the Pickens 30-mile ring. County and city portals were captcha-blocked during the verified pull.",
  },
  {
    id: "hvac-sc-anderson",
    county: "Anderson",
    state: "SC",
    note: "In the Pickens 30-mile ring. Public search starts after 2016, so no 10+ year HVAC file is ready.",
  },
  {
    id: "hvac-sc-laurens",
    county: "Laurens",
    state: "SC",
    note: "In the Pickens 30-mile ring. No public online permit search was available for the 10+ year HVAC pull.",
  },
  {
    id: "hvac-sc-abbeville",
    county: "Abbeville",
    state: "SC",
    note: "In the Pickens 30-mile ring. The county portal requires login and no public bulk search was available.",
  },
  {
    id: "hvac-nc-haywood",
    county: "Haywood",
    state: "NC",
    note: "In the Pickens 30-mile ring. The county mechanical portal starts in 2024, so no 10+ year HVAC file is ready.",
  },
];

const expandingMetros: Array<{ county: string; state: StateCode; note: string }> = [
  {
    county: "Mecklenburg",
    state: "NC",
    note: "Charlotte metro. Expanding coverage — reserve the county file.",
  },
  {
    county: "Wake",
    state: "NC",
    note: "Raleigh metro. Expanding coverage — reserve the county file.",
  },
  {
    county: "Charleston",
    state: "SC",
    note: "Charleston metro. Expanding coverage — reserve the county file.",
  },
  {
    county: "Duval",
    state: "FL",
    note: "Jacksonville metro. Expanding coverage — reserve the county file.",
  },
  {
    county: "Nassau",
    state: "FL",
    note: "Nassau County, FL. Expanding coverage — reserve the county file.",
  },
  {
    county: "Fulton",
    state: "GA",
    note: "Atlanta metro. Expanding coverage — reserve the county file.",
  },
  {
    county: "Gwinnett",
    state: "GA",
    note: "Gwinnett County. Expanding coverage — reserve the county file.",
  },
  {
    county: "Harris",
    state: "TX",
    note: "Houston metro. Expanding coverage — reserve the county file.",
  },
  {
    county: "Dallas",
    state: "TX",
    note: "Dallas metro. Expanding coverage — reserve the county file.",
  },
  {
    county: "Travis",
    state: "TX",
    note: "Austin metro. Expanding coverage — reserve the county file.",
  },
];

const solarReady: Array<Omit<CountyInventory, "trade" | "availability" | "ringCounty">> = [
  {
    id: "solar-fl-duval",
    county: "Duval",
    state: "FL",
    permits: 8382,
    phones: 0,
    note: "Existing solar permit file dated Dec 1, 2026. Public records in this file include 0 phones.",
  },
  {
    id: "solar-fl-st-johns",
    county: "St. Johns",
    state: "FL",
    permits: 3660,
    phones: 0,
    note: "Existing solar permit file dated Dec 1, 2026. Public records in this file include 0 phones.",
  },
  {
    id: "solar-fl-clay",
    county: "Clay",
    state: "FL",
    permits: 2411,
    phones: 0,
    note: "Existing solar permit file dated Dec 1, 2026. Public records in this file include 0 phones.",
  },
  {
    id: "solar-nc-buncombe",
    county: "Buncombe",
    state: "NC",
    permits: 1190,
    phones: 55,
    note: "Existing solar permit file dated Dec 1, 2026. 55 rows include a phone. This file is separate from Buncombe HVAC.",
  },
  {
    id: "solar-nc-henderson",
    county: "Henderson",
    state: "NC",
    permits: 150,
    phones: 0,
    note: "Existing solar permit file dated Dec 1, 2026. Public records in this file include 0 phones.",
  },
  {
    id: "solar-sc-greenville",
    county: "Greenville",
    state: "SC",
    permits: 144,
    phones: 0,
    note: "Existing solar permit file dated Dec 1, 2026. Mostly Greer / Greenville-side records. 0 phones.",
  },
  {
    id: "solar-sc-spartanburg",
    county: "Spartanburg",
    state: "SC",
    permits: 102,
    phones: 0,
    note: "Existing solar permit file dated Dec 1, 2026. Greer Spartanburg-side and City of Spartanburg records. 0 phones.",
  },
  {
    id: "solar-nc-jackson",
    county: "Jackson",
    state: "NC",
    permits: 29,
    phones: 0,
    note: "Existing solar permit file dated Dec 1, 2026. 0 phones.",
  },
  {
    id: "solar-fl-nassau",
    county: "Nassau",
    state: "FL",
    permits: 25,
    phones: 0,
    note: "Existing solar permit file dated Dec 1, 2026. 0 phones.",
  },
  {
    id: "solar-nc-rutherford",
    county: "Rutherford",
    state: "NC",
    permits: 4,
    phones: 4,
    note: "Existing solar permit file dated Dec 1, 2026. 4 rows include a phone.",
  },
  {
    id: "solar-nc-macon",
    county: "Macon",
    state: "NC",
    permits: 1,
    phones: 1,
    note: "Existing solar permit file dated Dec 1, 2026. 1 row includes a phone.",
  },
  {
    id: "solar-nc-transylvania",
    county: "Transylvania",
    state: "NC",
    permits: 1,
    phones: 1,
    note: "Existing solar permit file dated Dec 1, 2026. 1 row includes a phone.",
  },
];

function expandingCounty(
  trade: TradeId,
  county: string,
  state: StateCode,
  note: string,
  ringCounty: boolean,
): CountyInventory {
  return {
    id: `${trade}-${state.toLowerCase()}-${county.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
    county,
    state,
    trade,
    permits: null,
    phones: null,
    availability: "expanding",
    ringCounty,
    note,
  };
}

const roofingCounties: CountyInventory[] = [
  ...["Pickens", "Greenville", "Oconee", "Anderson", "Spartanburg", "Laurens", "Abbeville", "Charleston"].map(
    (county) =>
      expandingCounty(
        "roofing",
        county,
        "SC",
        "15+ year residential roofing file is in reservation. Counts publish when the county pull is verified.",
        county !== "Charleston",
      ),
  ),
  ...["Transylvania", "Henderson", "Jackson", "Macon", "Polk", "Haywood", "Buncombe", "Rutherford", "Mecklenburg", "Wake"].map(
    (county) =>
      expandingCounty(
        "roofing",
        county,
        "NC",
        "15+ year residential roofing file is in reservation. Counts publish when the county pull is verified.",
        !["Mecklenburg", "Wake"].includes(county),
      ),
  ),
  ...["Duval", "Nassau"].map((county) =>
    expandingCounty(
      "roofing",
      county,
      "FL",
      "15+ year residential roofing file is in reservation. Counts publish when the county pull is verified.",
      false,
    ),
  ),
  ...["Fulton", "Gwinnett"].map((county) =>
    expandingCounty(
      "roofing",
      county,
      "GA",
      "15+ year residential roofing file is in reservation. Counts publish when the county pull is verified.",
      false,
    ),
  ),
  ...["Harris", "Dallas", "Travis"].map((county) =>
    expandingCounty(
      "roofing",
      county,
      "TX",
      "15+ year residential roofing file is in reservation. Counts publish when the county pull is verified.",
      false,
    ),
  ),
];

export const COUNTIES: CountyInventory[] = [
  ...hvacReady.map((row) => ({
    ...row,
    trade: "hvac" as const,
    availability: "ready" as const,
    ringCounty: true,
  })),
  ...hvacExpandingRing.map((row) =>
    expandingCounty("hvac", row.county, row.state, row.note, true),
  ),
  ...expandingMetros.map((row) => expandingCounty("hvac", row.county, row.state, row.note, false)),
  ...roofingCounties,
  ...solarReady.map((row) => ({
    ...row,
    trade: "solar" as const,
    availability: "ready" as const,
    ringCounty: ["Buncombe", "Henderson", "Jackson", "Macon", "Rutherford", "Transylvania", "Greenville", "Spartanburg"].includes(
      row.county,
    ),
  })),
  ...expandingMetros
    .filter((row) => !solarReady.some((solar) => solar.county === row.county && solar.state === row.state))
    .map((row) =>
      expandingCounty(
        "solar",
        row.county,
        row.state,
        "Existing solar coverage for this metro is open for reservation.",
        false,
      ),
    ),
  ...["Pickens", "Oconee", "Anderson", "Laurens", "Abbeville"].map((county) =>
    expandingCounty(
      "solar",
      county,
      "SC",
      "Existing solar file for this county is open for reservation. The Dec 1, 2026 solar pull recorded 0 leads here.",
      true,
    ),
  ),
  expandingCounty(
    "solar",
    "Haywood",
    "NC",
    "Existing solar file for Haywood County is open for reservation.",
    true,
  ),
  expandingCounty(
    "solar",
    "Polk",
    "NC",
    "Existing solar file for Polk County is open for reservation.",
    true,
  ),
];

export function getCounty(id: string): CountyInventory | undefined {
  return COUNTIES.find((county) => county.id === id);
}

export function filterCounties(input: {
  trade: TradeId;
  state: StateCode | "ALL";
  query: string;
}): CountyInventory[] {
  const query = input.query.trim().toLowerCase();
  return COUNTIES.filter((county) => {
    if (county.trade !== input.trade) return false;
    if (input.state !== "ALL" && county.state !== input.state) return false;
    if (!query) return true;
    return (
      county.county.toLowerCase().includes(query) ||
      county.state.toLowerCase().includes(query) ||
      `${county.county} ${county.state}`.toLowerCase().includes(query)
    );
  }).sort((a, b) => {
    if (a.availability !== b.availability) return a.availability === "ready" ? -1 : 1;
    return (b.phones ?? -1) - (a.phones ?? -1) || a.county.localeCompare(b.county);
  });
}

export function tradeLabel(trade: TradeId): string {
  return TRADES.find((item) => item.id === trade)?.label ?? trade;
}
