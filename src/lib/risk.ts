import type { Property, PropertyType } from "./domain";

// Rentwell Fraud Shield: advisory, rule-based warning signs. It never judges a person.

export const WARNING_SIGNS = [
  { id: "pay_before_viewing", label: "I am asked to pay before seeing the property", weight: 3 },
  {
    id: "inspection_fee",
    label: "An inspection or registration fee is demanded before viewing",
    weight: 2,
  },
  {
    id: "cash_only",
    label: "Only cash or a personal account is accepted, with no receipt",
    weight: 2,
  },
  { id: "no_documents", label: "No ownership or authority-to-let documents are shown", weight: 3 },
  { id: "pressure", label: "I am pressured to pay today because others are waiting", weight: 2 },
  { id: "no_landlord", label: "I am not allowed to meet or speak with the landlord", weight: 2 },
  { id: "no_agreement", label: "No written tenancy agreement is offered", weight: 2 },
  { id: "changing_story", label: "The price or the terms keep changing", weight: 1 },
] as const;
export type WarningSignId = (typeof WARNING_SIGNS)[number]["id"];

export type RiskLevel = "none_selected" | "some_caution" | "high_caution";

export type RiskAssessment = {
  level: RiskLevel;
  points: number;
  reasons: string[];
  priceNote: string | null;
};

export type RiskInput = {
  signs: WarningSignId[];
  quotedRent?: number | null;
  area?: string | null;
  propertyType?: PropertyType | null;
};

/** Lowest rent among comparable demo records without risk warnings, or null if none exist. */
export function lowestComparableRent(
  properties: Property[],
  area: string,
  propertyType: PropertyType,
): number | null {
  const rents = properties
    .filter((p) => p.area === area && p.propertyType === propertyType && p.riskFlags.length === 0)
    .map((p) => p.annualRent);
  return rents.length > 0 ? Math.min(...rents) : null;
}

export function assessRisk(input: RiskInput, properties: Property[]): RiskAssessment {
  const reasons: string[] = [];
  let points = 0;
  for (const sign of WARNING_SIGNS) {
    if (input.signs.includes(sign.id)) {
      points += sign.weight;
      reasons.push(sign.label);
    }
  }

  let priceNote: string | null = null;
  if (input.quotedRent && input.quotedRent > 0 && input.area && input.propertyType) {
    const lowest = lowestComparableRent(properties, input.area, input.propertyType);
    if (lowest === null) {
      priceNote =
        "No comparable demonstration listing exists for this area and property type, so the price could not be compared.";
    } else if (input.quotedRent < lowest * 0.7) {
      points += 2;
      reasons.push("The quoted rent is far below comparable demonstration listings");
      priceNote = `The quoted rent is more than 30% below the lowest comparable demonstration listing (₦${lowest.toLocaleString("en-NG")}). Unusually low prices are a common warning sign.`;
    } else {
      priceNote = `The quoted rent is in line with comparable demonstration listings (lowest: ₦${lowest.toLocaleString("en-NG")}).`;
    }
  }

  const level: RiskLevel =
    points === 0 ? "none_selected" : points >= 3 ? "high_caution" : "some_caution";
  return { level, points, reasons, priceNote };
}
