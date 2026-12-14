import type { AmenityKey, Area, PropertyType, Requirements } from "./domain";

// Rule-based reading of a housing request. Used when the AI assistant is unavailable.

const AREA_PATTERNS: [RegExp, Area][] = [
  [/\b(unical|university of calabar|campus)\b/i, "University of Calabar surroundings"],
  [/\bmarian\b/i, "Marian"],
  [/\bstate housing\b/i, "State Housing"],
  [/\bcalabar south\b/i, "Calabar South"],
  [/\b(eight|8)\s*miles?\b/i, "Eight Miles"],
  [/\bparliamentary\b/i, "Parliamentary Extension"],
];

const TYPE_PATTERNS: [RegExp, PropertyType][] = [
  [/\bself[\s-]?con(tain(ed)?)?\b|\bselfcon\b|\bstudio\b/i, "self_contained"],
  [/\b(single|one|1)\s+room\b/i, "single_room"],
  [/\b(one|1)[\s-]?bed(room)?\b|\bmini[\s-]?flat\b/i, "one_bedroom"],
  [/\b(two|2)[\s-]?bed(room)?\b/i, "two_bedroom"],
  [/\b(three|3)[\s-]?bed(room)?\b/i, "three_bedroom"],
];

const AMENITY_PATTERNS: [RegExp, AmenityKey][] = [
  [/\b(private|own|personal)\s+(bathroom|toilet)\b/i, "private_bathroom"],
  [/\bkitchen\b/i, "kitchen"],
  [/\btile[ds]?\b/i, "tiled_floors"],
  [/\bprepaid\b|\bmeter\b/i, "prepaid_meter"],
  [/\bborehole\b|\bwater\b/i, "borehole_water"],
  [/\bfence[d]?\b/i, "fenced_compound"],
  [/\bsecurity\b|\bgate[d]?\b|\bsecure\b/i, "security_gate"],
  [/\bparking\b|\bcar\b/i, "parking"],
  [/\bwardrobe\b/i, "wardrobe"],
  [/\bbalcony\b/i, "balcony"],
  [/\bgenerator\b|\bgen\b/i, "generator_backup"],
  [/\bpop\b/i, "pop_ceiling"],
];

/** Well-known places outside Calabar. The rule-based reader only recognises this short list. */
const OUTSIDE_CALABAR =
  /\b(lagos|lekki|ikeja|abuja|uyo|port\s*harcourt|enugu|ibadan|kano|benin city|owerri|ikom|ogoja)\b/i;

export function parseBudget(text: string): number | null {
  const re = /(\d{1,3}(?:,\d{3})+|\d+(?:\.\d+)?)\s*(million|thousand|m|k)?\b/gi;
  for (const match of text.matchAll(re)) {
    const raw = match[1];
    if (!raw) continue;
    let value = Number(raw.replace(/,/g, ""));
    const unit = match[2]?.toLowerCase();
    if (unit === "k" || unit === "thousand") value *= 1_000;
    if (unit === "m" || unit === "million") value *= 1_000_000;
    if (Number.isFinite(value) && value >= 20_000 && value <= 50_000_000) return Math.round(value);
  }
  return null;
}

export function parseRequest(text: string): Requirements {
  const areas = AREA_PATTERNS.filter(([re]) => re.test(text)).map(([, a]) => a);
  const propertyTypes = TYPE_PATTERNS.filter(([re]) => re.test(text)).map(([, t]) => t);
  const amenities = AMENITY_PATTERNS.filter(([re]) => re.test(text)).map(([, a]) => a);
  const nearUniversity = /\b(student|unical|university|campus|school)\b/i.test(text);
  return {
    budget: parseBudget(text),
    budgetScope: /\b(total|all[\s-]?in|everything|upfront|up front|altogether)\b/i.test(text)
      ? "total_upfront"
      : "annual_rent",
    areas: [...new Set(areas)],
    propertyTypes: [...new Set(propertyTypes)],
    amenities: [...new Set(amenities)],
    nearUniversity,
    transportImportant: /\b(transport\w*|keke|taxi|bus(es)?|commut\w*|motorable)\b/i.test(text),
    language: /\b(dey|abeg|wey|una|sef|wetin|fit)\b/i.test(text) ? "pidgin" : "english",
    outsideKnownAreas: OUTSIDE_CALABAR.test(text),
    // Simple keyword rules cannot tell which unknown words are features, so this stays false.
    unrecordedFeature: false,
  };
}
