import { describe, expect, it } from "vitest";
import { COUNTIES, HVAC_MARKET, SOLAR_MARKET, countyLabel, filterCounties } from "../src/lib/inventory";
import {
  canSellPhonePack,
  canSellStarter,
  checkoutBatchOffer,
  exclusivePackPrice,
  priceCartLine,
  standardLeadPrice,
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
    expect(solar[0]?.phones).toBe(719);
    expect(hvac.find((county) => county.county === "Buncombe")?.permits).toBe(14843);
  });
});

describe("10-state solar inventory", () => {
  it("keeps the verified solar phone total and trade split", () => {
    const solar = COUNTIES.filter((county) => county.trade === "solar" && county.availability === "ready");
    const phones = solar.reduce((sum, county) => sum + (county.phones ?? 0), 0);
    expect(SOLAR_MARKET.phones).toBe(118821);
    expect(SOLAR_MARKET.counties).toBe(99);
    expect(solar).toHaveLength(99);
    expect(phones).toBe(118821);
    expect(new Set(solar.map((county) => county.state)).size).toBe(10);
  });

  it("opens starter batches only where the solar phone file has 500 phones", () => {
    const wake = COUNTIES.find((county) => county.id === "solar-nc-wake");
    const alamance = COUNTIES.find((county) => county.id === "solar-nc-alamance");
    const henderson = COUNTIES.find((county) => county.id === "solar-nc-henderson");
    const dc = COUNTIES.find((county) => county.id === "solar-dc-district-of-columbia");
    expect(wake && canSellStarter(wake)).toBe(true);
    expect(alamance && canSellPhonePack(alamance)).toBe(true);
    expect(alamance && canSellStarter(alamance)).toBe(false);
    expect(henderson && canSellPhonePack(henderson)).toBe(false);
    expect(dc && countyLabel(dc)).toBe("District of Columbia");
    const starter = priceCartLine(wake!, {
      countyId: wake!.id,
      kind: "starter",
      leads: 500,
      lockMode: "standard",
    });
    expect(starter?.totalDollars).toBe(225);
    expect(starter?.trade).toBe("solar");
  });

  it("lists California and keeps roofing unsellable", () => {
    const california = filterCounties({ trade: "solar", state: "CA", query: "san diego" });
    expect(california).toHaveLength(1);
    expect(california[0]?.phones).toBe(10113);
    const roofing = COUNTIES.find((county) => county.trade === "roofing");
    expect(roofing && canSellPhonePack(roofing)).toBe(false);
  });
});

describe("pricing", () => {
  it("prices exclusive county locks at 75 cents per phone with no cap", () => {
    expect(exclusivePackPrice(181)).toBe(135.75);
    const rutherford = COUNTIES.find((county) => county.id === "hvac-nc-rutherford");
    expect(rutherford && canSellStarter(rutherford)).toBe(false);
    expect(rutherford && canSellPhonePack(rutherford)).toBe(false);
    expect(exclusivePackPrice(8040)).toBe(6030);
    expect(exclusivePackPrice(7140)).toBe(5355);
  });

  it("prices standard leads at 45 cents per phone", () => {
    expect(starterPackPrice()).toBe(225);
    expect(standardLeadPrice(1000)).toBe(450);
    expect(standardLeadPrice(8040)).toBe(3618);
  });

  it("offers a checkout starter batch when the county has 500 phones", () => {
    const henderson = COUNTIES.find((county) => county.id === "hvac-nc-henderson");
    const polk = COUNTIES.find((county) => county.id === "hvac-nc-polk");
    const starter = henderson ? checkoutBatchOffer(henderson, "standard") : null;
    const exclusive = polk ? checkoutBatchOffer(polk, "standard") : null;
    expect(starter?.kind).toBe("starter");
    expect(starter?.leads).toBe(500);
    expect(starter?.totalDollars).toBe(225);
    expect(exclusive?.kind).toBe("exclusive");
    expect(exclusive?.leads).toBe(181);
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
    expect(locked?.leads).toBe(8040);
    expect(locked?.unitPrice).toBe(0.75);
    expect(locked?.totalDollars).toBe(6030);
    const restored = priceCartLine(henderson!, {
      countyId: henderson!.id,
      kind: locked!.requestedKind,
      leads: locked!.requestedLeads,
      lockMode: "standard",
    });
    expect(restored?.kind).toBe("starter");
    expect(restored?.totalDollars).toBe(225);
    const custom = priceCartLine(henderson!, {
      countyId: henderson!.id,
      kind: "bundle",
      leads: 1000,
      lockMode: "standard",
    });
    expect(custom?.leads).toBe(1000);
    expect(custom?.totalDollars).toBe(450);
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

describe("sample file", () => {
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
