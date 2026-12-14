import { propertyCosts, type CostBreakdown } from "./costs";
import {
  PROPERTY_TYPE_LABELS,
  amenityLabel,
  formatNaira,
  type Property,
  type Requirements,
} from "./domain";

export type Match = {
  property: Property;
  costs: CostBreakdown;
  /** 0-100: share of the stated requirements this record satisfies. */
  score: number;
  met: string[];
  unmet: string[];
  limitations: string[];
  /** null when the renter gave no budget. */
  withinBudget: boolean | null;
};

export type MatchResult = {
  /** Available records without risk warnings, best first. */
  recommended: Match[];
  /** Records that fit on paper but carry demonstration risk warnings. Never recommended. */
  cautions: Match[];
  /** True when at least one recommendation satisfies every stated requirement. */
  hasFullMatch: boolean;
  /** False when the request contained no budget, area, home type or other requirement to match on. */
  hasCriteria: boolean;
};

function evaluate(property: Property, req: Requirements): Match {
  const costs = propertyCosts(property);
  const met: string[] = [];
  const unmet: string[] = [];
  const limitations: string[] = [];
  let earned = 0;
  let possible = 0;
  let withinBudget: boolean | null = null;

  if (req.budget !== null) {
    possible += 40;
    const compared = req.budgetScope === "total_upfront" ? costs.total : costs.annualRent;
    const what = req.budgetScope === "total_upfront" ? "Total move-in cost" : "Annual rent";
    withinBudget = compared <= req.budget;
    if (withinBudget) {
      earned += 40;
      met.push(`${what} ${formatNaira(compared)} is within your ${formatNaira(req.budget)} budget`);
    } else {
      const over = compared - req.budget;
      if (over <= req.budget * 0.15) earned += 15;
      unmet.push(`${what} ${formatNaira(compared)} is ${formatNaira(over)} above your budget`);
    }
    if (req.budgetScope === "annual_rent" && costs.total > req.budget) {
      limitations.push(
        `Fees and deposits bring the total move-in cost to ${formatNaira(costs.total)}, which is ${formatNaira(costs.total - req.budget)} more than the ${formatNaira(req.budget)} you mentioned`,
      );
    }
  }

  if (req.propertyTypes.length > 0) {
    possible += 25;
    const label = PROPERTY_TYPE_LABELS[property.propertyType];
    if (req.propertyTypes.includes(property.propertyType)) {
      earned += 25;
      met.push(`Property type matches: ${label}`);
    } else {
      unmet.push(`Different property type: ${label}`);
    }
  }

  // "Near the university" is already scored below, so the campus area is not counted twice.
  const areas: string[] = req.nearUniversity
    ? req.areas.filter((a) => a !== "University of Calabar surroundings")
    : req.areas;
  if (areas.length > 0) {
    possible += 15;
    if (areas.includes(property.area)) {
      earned += 15;
      met.push(`In your preferred area: ${property.area}`);
    } else {
      unmet.push(`Outside your preferred area (this one is in ${property.area})`);
    }
  }

  // A place or feature the records cannot hold counts as unmet, so no listing is shown as a full match.
  if (req.outsideKnownAreas) {
    possible += 15;
    unmet.push(
      `Not in the place you named; the demonstration listings cover six Calabar areas (this one is in ${property.area})`,
    );
  }
  if (req.unrecordedFeature) {
    possible += 5;
    unmet.push("A feature you asked for is not recorded for any demonstration listing");
  }

  if (req.nearUniversity) {
    possible += 15;
    if (property.nearUniversity) {
      earned += 15;
      met.push("Close to the University of Calabar (demo record)");
    } else {
      unmet.push("Not recorded as close to the University of Calabar");
    }
  }

  if (req.transportImportant) {
    possible += 10;
    if (property.transportAccess === "easy") {
      earned += 10;
      met.push("Easy access to public transport (demo rating)");
    } else if (property.transportAccess === "moderate") {
      earned += 5;
      limitations.push("Public transport access is rated moderate in this demo record");
    } else {
      unmet.push("Public transport access is rated limited in this demo record");
    }
  }

  for (const amenity of req.amenities) {
    possible += 5;
    if (property.amenities.includes(amenity)) {
      earned += 5;
      met.push(`Has ${amenityLabel(amenity).toLowerCase()}`);
    } else {
      unmet.push(`No ${amenityLabel(amenity).toLowerCase()} recorded`);
    }
  }

  if (property.demoStatus !== "documents_reviewed") {
    limitations.push("Documents for this demo record have not been reviewed");
  }

  return {
    property,
    costs,
    score: possible === 0 ? 0 : Math.round((earned / possible) * 100),
    met,
    unmet,
    limitations,
    withinBudget,
  };
}

/** Transparent, rule-based ranking. Only records passed in can ever be returned. */
export function matchProperties(properties: Property[], req: Requirements, limit = 5): MatchResult {
  const ranked = properties
    .filter((p) => p.isAvailable)
    .map((p) => evaluate(p, req))
    .sort((a, b) => b.score - a.score || a.costs.total - b.costs.total);

  const hasCriteria = ranked.some((m) => m.met.length + m.unmet.length > 0);
  if (!hasCriteria) return { recommended: [], cautions: [], hasFullMatch: false, hasCriteria };

  const recommended = ranked
    .filter((m) => m.property.riskFlags.length === 0 && m.score > 0)
    .slice(0, limit);
  const cautions = ranked
    .filter((m) => m.property.riskFlags.length > 0 && m.score >= 60)
    .slice(0, 2);

  return {
    recommended,
    cautions,
    hasFullMatch: recommended.some((m) => m.unmet.length === 0 && m.met.length > 0),
    hasCriteria,
  };
}
