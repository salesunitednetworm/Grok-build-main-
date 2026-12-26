import { describe, expect, it } from "vitest";
import { COUNTIES, HVAC_MARKET, filterCounties } from "../src/lib/inventory";
import {
  canSellPhonePack,
  canSellStarter,
  estimateRoi,
  exclusivePackPrice,
  priceCartLine,
  starterPackPrice,
} from "../src/lib/pricing";
import { SAMPLE_COLUMNS, sampleCsv, sampleRows } from "../src/lib/sample";

describe("verified HVAC inventory", () => {
  it("keeps the live Pickens market totals", () => {
    expect(HVAC_MARKET.permits).toBe(32592);
    expect(HVAC_MARKET.phones).toBe(18025);
    expect(HVAC_MARKET.ringCounties).toBe(15);
  });

  it("adds county HVAC files back to the market totals", () => {
    const ready = COUNTIES.filter((county) => county.trade === "hvac" && county.availability === "ready");
    const permits = ready.reduce((sum, county) => sum + (county.permits ?? 0), 0);
    const phones = ready.reduce((sum, county) => sum + (county.phones ?? 0), 0);
    expect(permits).toBe(32592);
    expect(phones).toBe(18025);
  });

  it("never mixes trades inside one county list", () => {
    const hvac = filterCounties({ trade: "hvac", state: "ALL", query: "" });
    const solar = filterCounties({ trade: "solar", state: "ALL", query: "buncombe" });
    expect(hvac.every((county) => county.trade === "hvac")).toBe(true);
    expect(solar).toHaveLength(1);
    expect(solar[0]?.permits).toBe(1190);
    expect(hvac.find((county) => county.county === "Buncombe")?.permits).toBe(14843);
  });
});

describe("pricing", () => {
  it("scales exclusive packs between 1500 and 5000", () => {
    expect(exclusivePackPrice(181)).toBe(1600);
    const rutherford = COUNTIES.find((county) => county.id === "hvac-nc-rutherford");
    expect(rutherford && canSellStarter(rutherford)).toBe(false);
    expect(rutherford && canSellPhonePack(rutherford)).toBe(false);
    expect(exclusivePackPrice(8040)).toBe(5000);
    expect(exclusivePackPrice(7140)).toBeGreaterThan(4000);
    expect(exclusivePackPrice(7140)).toBeLessThanOrEqual(5000);
  });

  it("prices a 500-lead starter at 45 cents", () => {
    expect(starterPackPrice()).toBe(225);
  });

  it("blocks starter packs under 500 verified phones", () => {
    const polk = COUNTIES.find((county) => county.id === "hvac-nc-polk");
    const henderson = COUNTIES.find((county) => county.id === "hvac-nc-henderson");
    expect(polk && canSellStarter(polk)).toBe(false);
    expect(henderson && canSellStarter(henderson)).toBe(true);
  });

  it("reprices cart lines from inventory, including exclusive lock", () => {
    const henderson = COUNTIES.find((county) => county.id === "hvac-nc-henderson");
    expect(henderson).toBeTruthy();
    const standard = priceCartLine(henderson!, {
      countyId: henderson!.id,
      kind: "starter",
      leads: 500,
      lockMode: "standard",
    });
    const locked = priceCartLine(henderson!, {
      countyId: henderson!.id,
      kind: "starter",
      leads: 500,
      lockMode: "exclusive",
    });
    expect(standard?.totalDollars).toBe(225);
    expect(locked?.kind).toBe("exclusive");
    expect(locked?.totalDollars).toBe(5000);
    const restored = priceCartLine(henderson!, {
      countyId: henderson!.id,
      kind: locked!.requestedKind,
      leads: locked!.requestedLeads,
      lockMode: "standard",
    });
    expect(restored?.kind).toBe("starter");
    expect(restored?.totalDollars).toBe(225);
    const exclusiveThenStandard = priceCartLine(henderson!, {
      countyId: henderson!.id,
      kind: "exclusive",
      leads: 8040,
      lockMode: "standard",
    });
    expect(exclusiveThenStandard?.kind).toBe("bundle");
    expect(exclusiveThenStandard?.totalDollars).toBe(3618);
  });
});

describe("ROI and sample file", () => {
  it("shows that one HVAC ticket can pay for a starter pack", () => {
    const roi = estimateRoi({ leads: 500, listCost: 225, ticket: 9500, closeRatePercent: 1.5 });
    expect(roi.headline).toContain("1 closed job pays for this list");
    expect(roi.projectedRevenue).toBe(71250);
  });

  it("marks every sample row and uses 555 numbers", () => {
    const csv = sampleCsv("hvac");
    expect(csv).toContain("SAMPLE PREVIEW");
    expect(csv).toContain(SAMPLE_COLUMNS.join(","));
    for (const row of sampleRows("hvac")) {
      expect(row["Record Status"]).toBe("SAMPLE PREVIEW");
      expect(row["Verified Mobile/Landline"]).toMatch(/555/);
      expect(row["Trade Type"]).toBe("10+ Yr HVAC");
    }
    expect(sampleRows("solar").every((row) => row["Trade Type"] === "Existing Solar")).toBe(true);
    expect(sampleRows("roofing").every((row) => row["Trade Type"] === "15+ Yr Roofing")).toBe(true);
  });
});
