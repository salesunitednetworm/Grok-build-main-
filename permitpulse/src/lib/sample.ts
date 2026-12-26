import type { TradeId } from "./inventory";
import { tradeLabel } from "./inventory";

export const SAMPLE_COLUMNS = [
  "Record Status",
  "Owner Name",
  "Street Address",
  "City/State/ZIP",
  "Verified Mobile/Landline",
  "Permit Number",
  "Permit Issue Date",
  "Equipment Age",
  "Trade Type",
] as const;

export type SampleRow = Record<(typeof SAMPLE_COLUMNS)[number], string>;

const HVAC_ROWS: SampleRow[] = [
  {
    "Record Status": "SAMPLE PREVIEW",
    "Owner Name": "Sample Owner A. Hale",
    "Street Address": "100 Example Ridge Rd",
    "City/State/ZIP": "Hendersonville, NC 28739",
    "Verified Mobile/Landline": "(828) 555-0142",
    "Permit Number": "SAMPLE-HVAC-1001",
    "Permit Issue Date": "2014-06-12",
    "Equipment Age": "12 years",
    "Trade Type": "10+ Yr HVAC",
  },
  {
    "Record Status": "SAMPLE PREVIEW",
    "Owner Name": "Sample Owner B. Quinn",
    "Street Address": "240 Placeholder Lane",
    "City/State/ZIP": "Asheville, NC 28803",
    "Verified Mobile/Landline": "(828) 555-0198",
    "Permit Number": "SAMPLE-HVAC-1002",
    "Permit Issue Date": "2013-09-03",
    "Equipment Age": "13 years",
    "Trade Type": "10+ Yr HVAC",
  },
  {
    "Record Status": "SAMPLE PREVIEW",
    "Owner Name": "Sample Owner C. Brennan",
    "Street Address": "18 Demo Orchard Ct",
    "City/State/ZIP": "Greer, SC 29650",
    "Verified Mobile/Landline": "(864) 555-0164",
    "Permit Number": "SAMPLE-HVAC-1003",
    "Permit Issue Date": "2015-04-21",
    "Equipment Age": "11 years",
    "Trade Type": "10+ Yr HVAC",
  },
  {
    "Record Status": "SAMPLE PREVIEW",
    "Owner Name": "Sample Owner D. Ellis",
    "Street Address": "905 Fictional Mill Rd",
    "City/State/ZIP": "Brevard, NC 28712",
    "Verified Mobile/Landline": "(828) 555-0117",
    "Permit Number": "SAMPLE-HVAC-1004",
    "Permit Issue Date": "2012-11-08",
    "Equipment Age": "14 years",
    "Trade Type": "10+ Yr HVAC",
  },
  {
    "Record Status": "SAMPLE PREVIEW",
    "Owner Name": "Sample Owner E. Navarro",
    "Street Address": "42 Sample Creek Dr",
    "City/State/ZIP": "Franklin, NC 28734",
    "Verified Mobile/Landline": "(828) 555-0180",
    "Permit Number": "SAMPLE-HVAC-1005",
    "Permit Issue Date": "2011-02-17",
    "Equipment Age": "15 years",
    "Trade Type": "10+ Yr HVAC",
  },
];

const ROOF_ROWS: SampleRow[] = [
  {
    "Record Status": "SAMPLE PREVIEW",
    "Owner Name": "Sample Owner R. Calder",
    "Street Address": "310 Example Shingle Way",
    "City/State/ZIP": "Greenville, SC 29601",
    "Verified Mobile/Landline": "(864) 555-0133",
    "Permit Number": "SAMPLE-ROOF-2001",
    "Permit Issue Date": "2009-08-19",
    "Equipment Age": "17 years",
    "Trade Type": "15+ Yr Roofing",
  },
  {
    "Record Status": "SAMPLE PREVIEW",
    "Owner Name": "Sample Owner S. Ibarra",
    "Street Address": "77 Placeholder Ridge",
    "City/State/ZIP": "Hendersonville, NC 28792",
    "Verified Mobile/Landline": "(828) 555-0126",
    "Permit Number": "SAMPLE-ROOF-2002",
    "Permit Issue Date": "2008-05-02",
    "Equipment Age": "18 years",
    "Trade Type": "15+ Yr Roofing",
  },
  {
    "Record Status": "SAMPLE PREVIEW",
    "Owner Name": "Sample Owner T. Nguyen",
    "Street Address": "14 Demo Cedar Ln",
    "City/State/ZIP": "Asheville, NC 28804",
    "Verified Mobile/Landline": "(828) 555-0175",
    "Permit Number": "SAMPLE-ROOF-2003",
    "Permit Issue Date": "2010-03-28",
    "Equipment Age": "16 years",
    "Trade Type": "15+ Yr Roofing",
  },
];

const SOLAR_ROWS: SampleRow[] = [
  {
    "Record Status": "SAMPLE PREVIEW",
    "Owner Name": "Sample Owner L. Okonkwo",
    "Street Address": "520 Example Array Dr",
    "City/State/ZIP": "Asheville, NC 28806",
    "Verified Mobile/Landline": "(828) 555-0159",
    "Permit Number": "SAMPLE-SOLAR-3001",
    "Permit Issue Date": "2021-07-14",
    "Equipment Age": "5 years",
    "Trade Type": "Existing Solar",
  },
  {
    "Record Status": "SAMPLE PREVIEW",
    "Owner Name": "Sample Owner M. Petrov",
    "Street Address": "88 Placeholder Inverter St",
    "City/State/ZIP": "Jacksonville, FL 32207",
    "Verified Mobile/Landline": "(904) 555-0108",
    "Permit Number": "SAMPLE-SOLAR-3002",
    "Permit Issue Date": "2020-11-02",
    "Equipment Age": "6 years",
    "Trade Type": "Existing Solar",
  },
  {
    "Record Status": "SAMPLE PREVIEW",
    "Owner Name": "Sample Owner N. Shah",
    "Street Address": "6 Demo Battery Ct",
    "City/State/ZIP": "Greer, SC 29651",
    "Verified Mobile/Landline": "(864) 555-0191",
    "Permit Number": "SAMPLE-SOLAR-3003",
    "Permit Issue Date": "2022-04-09",
    "Equipment Age": "4 years",
    "Trade Type": "Existing Solar",
  },
];

export function sampleRows(trade: TradeId): SampleRow[] {
  if (trade === "roofing") return ROOF_ROWS;
  if (trade === "solar") return SOLAR_ROWS;
  return HVAC_ROWS;
}

function csvEscape(value: string): string {
  if (/[",\n]/.test(value)) return `"${value.replaceAll('"', '""')}"`;
  return value;
}

export function sampleCsv(trade: TradeId): string {
  const rows = sampleRows(trade);
  const header = SAMPLE_COLUMNS.join(",");
  const body = rows.map((row) => SAMPLE_COLUMNS.map((column) => csvEscape(row[column])).join(","));
  const banner = [
    `# SAMPLE PREVIEW ONLY — fictional placeholder homeowners, 555 phone numbers, and sample permit IDs.`,
    `# Trade file: ${tradeLabel(trade)}. This file shows the CSV / CRM column structure. It is not a live homeowner list.`,
  ];
  return `${banner.join("\n")}\n${header}\n${body.join("\n")}\n`;
}

export function sampleFilename(trade: TradeId): string {
  return `permitpulse-sample-preview-${trade}.csv`;
}
