import { describe, expect, it } from "vitest";

import { compareToBudget, computeCosts } from "@/lib/costs";
import type { Property } from "@/lib/domain";
import { matchProperties } from "@/lib/matching";
import { parseBudget, parseRequest } from "@/lib/parse-request";
import { assessRisk } from "@/lib/risk";

function property(overrides: Partial<Property>): Property {
  return {
    code: "RW-DEMO-900",
    title: "Test",
    area: "Marian",
    propertyType: "self_contained",
    bedrooms: 1,
    annualRent: 300_000,
    agencyFee: 30_000,
    legalFee: 30_000,
    cautionDeposit: 20_000,
    otherCharges: [],
    amenities: ["private_bathroom", "kitchen"],
    transportAccess: "easy",
    nearUniversity: false,
    demoStatus: "documents_reviewed",
    riskFlags: [],
    isAvailable: true,
    imageKeys: [],
    description: "",
    ...overrides,
  };
}

describe("rental cost calculation", () => {
  it("adds rent, agency, legal, caution and other charges (owner's example: 470,000)", () => {
    const costs = computeCosts({
      annualRent: 350_000,
      agencyFee: 35_000,
      legalFee: 35_000,
      cautionDeposit: 30_000,
      otherCharges: [{ label: "Moving", amount: 20_000 }],
    });
    expect(costs.total).toBe(470_000);
  });

  it("reports a 20,000 shortfall against a 450,000 budget", () => {
    const result = compareToBudget(470_000, 450_000);
    expect(result.status).toBe("shortfall");
    expect(result.difference).toBe(-20_000);
  });

  it("reports money left over when the budget is higher", () => {
    expect(compareToBudget(470_000, 500_000)).toMatchObject({
      status: "within_budget",
      difference: 30_000,
    });
  });
});

describe("rule-based request reading (fallback mode)", () => {
  it("reads the owner's example request", () => {
    const req = parseRequest(
      "I am a student at the University of Calabar. I need a self-contained apartment within ₦350,000 annually, in a location with convenient transportation.",
    );
    expect(req.budget).toBe(350_000);
    expect(req.budgetScope).toBe("annual_rent");
    expect(req.propertyTypes).toEqual(["self_contained"]);
    expect(req.nearUniversity).toBe(true);
    expect(req.transportImportant).toBe(true);
  });

  it("reads shorthand amounts and Pidgin", () => {
    expect(parseBudget("my budget na 250k")).toBe(250_000);
    expect(parseBudget("2 bedroom for 1.2m")).toBe(1_200_000);
    const req = parseRequest("Abeg I dey find self con for Calabar South, 250k");
    expect(req.language).toBe("pidgin");
    expect(req.areas).toEqual(["Calabar South"]);
  });
});

describe("property matching", () => {
  const req = parseRequest("self-contained near unical within 350,000 with easy transport");

  it("ranks the record that meets every requirement first and explains why", () => {
    const result = matchProperties(
      [
        property({ code: "RW-DEMO-901", annualRent: 500_000 }),
        property({ code: "RW-DEMO-902", nearUniversity: true, annualRent: 340_000 }),
      ],
      req,
    );
    expect(result.recommended[0]?.property.code).toBe("RW-DEMO-902");
    expect(result.recommended[0]?.unmet).toEqual([]);
    expect(result.recommended[0]?.withinBudget).toBe(true);
    expect(result.hasFullMatch).toBe(true);
  });

  it("never recommends unavailable records or records with risk warnings", () => {
    const result = matchProperties(
      [
        property({ code: "RW-DEMO-903", nearUniversity: true, isAvailable: false }),
        property({ code: "RW-DEMO-904", nearUniversity: true, riskFlags: ["cash_only"] }),
        property({ code: "RW-DEMO-905", nearUniversity: true }),
      ],
      req,
    );
    expect(result.recommended.map((m) => m.property.code)).toEqual(["RW-DEMO-905"]);
    expect(result.cautions.map((m) => m.property.code)).toEqual(["RW-DEMO-904"]);
  });

  it("flags when fees push the move-in cost above the stated budget", () => {
    const result = matchProperties(
      [
        property({
          nearUniversity: true,
          annualRent: 350_000,
          agencyFee: 35_000,
          legalFee: 35_000,
        }),
      ],
      req,
    );
    expect(result.recommended[0]?.withinBudget).toBe(true);
    expect(result.recommended[0]?.limitations.join(" ")).toContain("₦440,000");
  });

  it("recommends nothing when the request states no requirement", () => {
    const result = matchProperties([property({})], parseRequest("hello there"));
    expect(result.hasCriteria).toBe(false);
    expect(result.recommended).toEqual([]);
  });

  it("says so when nothing is within budget", () => {
    const result = matchProperties([property({ annualRent: 900_000 })], req);
    expect(result.hasFullMatch).toBe(false);
    expect(result.recommended[0]?.withinBudget).toBe(false);
  });
});

describe("rental risk check", () => {
  it("advises high caution when payment is asked before viewing", () => {
    expect(assessRisk({ signs: ["pay_before_viewing"] }, []).level).toBe("high_caution");
  });

  it("flags a rent far below comparable demonstration listings", () => {
    const result = assessRisk(
      { signs: [], quotedRent: 150_000, area: "Marian", propertyType: "self_contained" },
      [property({ annualRent: 380_000 })],
    );
    expect(result.level).toBe("some_caution");
    expect(result.reasons).toHaveLength(1);
  });

  it("raises nothing when no warning sign is selected", () => {
    expect(assessRisk({ signs: [] }, []).level).toBe("none_selected");
  });
});
