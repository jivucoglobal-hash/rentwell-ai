import type { Charge, Property } from "./domain";

export type CostBreakdown = {
  annualRent: number;
  agencyFee: number;
  legalFee: number;
  cautionDeposit: number;
  otherCharges: Charge[];
  otherTotal: number;
  /** Everything due to move in for the first year. */
  total: number;
};

export type CostInput = {
  annualRent: number;
  agencyFee: number;
  legalFee: number;
  cautionDeposit: number;
  otherCharges: Charge[];
};

function whole(n: number): number {
  return Number.isFinite(n) && n > 0 ? Math.round(n) : 0;
}

/** Plain arithmetic only: the AI never calculates money. */
export function computeCosts(input: CostInput): CostBreakdown {
  const otherCharges = input.otherCharges.map((c) => ({ label: c.label, amount: whole(c.amount) }));
  const otherTotal = otherCharges.reduce((sum, c) => sum + c.amount, 0);
  const annualRent = whole(input.annualRent);
  const agencyFee = whole(input.agencyFee);
  const legalFee = whole(input.legalFee);
  const cautionDeposit = whole(input.cautionDeposit);
  return {
    annualRent,
    agencyFee,
    legalFee,
    cautionDeposit,
    otherCharges,
    otherTotal,
    total: annualRent + agencyFee + legalFee + cautionDeposit + otherTotal,
  };
}

export function propertyCosts(p: Property): CostBreakdown {
  return computeCosts(p);
}

export type Affordability = {
  budget: number;
  total: number;
  /** Positive when money is left over, negative when there is a shortfall. */
  difference: number;
  status: "within_budget" | "exact" | "shortfall";
};

export function compareToBudget(total: number, budget: number): Affordability {
  const difference = whole(budget) - whole(total);
  return {
    budget: whole(budget),
    total: whole(total),
    difference,
    status: difference > 0 ? "within_budget" : difference === 0 ? "exact" : "shortfall",
  };
}
