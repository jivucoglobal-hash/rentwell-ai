// Shared, client-safe definitions for Rentwell AI demonstration data.

export const AREAS = [
  "University of Calabar surroundings",
  "Marian",
  "State Housing",
  "Calabar South",
  "Eight Miles",
  "Parliamentary Extension",
] as const;
export type Area = (typeof AREAS)[number];

export const PROPERTY_TYPES = [
  "single_room",
  "self_contained",
  "one_bedroom",
  "two_bedroom",
  "three_bedroom",
] as const;
export type PropertyType = (typeof PROPERTY_TYPES)[number];

export const PROPERTY_TYPE_LABELS: Record<PropertyType, string> = {
  single_room: "Single room",
  self_contained: "Self-contained",
  one_bedroom: "One-bedroom flat",
  two_bedroom: "Two-bedroom flat",
  three_bedroom: "Three-bedroom home",
};

export const AMENITY_KEYS = [
  "private_bathroom",
  "kitchen",
  "tiled_floors",
  "prepaid_meter",
  "borehole_water",
  "fenced_compound",
  "security_gate",
  "parking",
  "wardrobe",
  "balcony",
  "generator_backup",
  "pop_ceiling",
] as const;
export type AmenityKey = (typeof AMENITY_KEYS)[number];

export const AMENITY_LABELS: Record<AmenityKey, string> = {
  private_bathroom: "Private bathroom",
  kitchen: "Kitchen",
  tiled_floors: "Tiled floors",
  prepaid_meter: "Prepaid electricity meter",
  borehole_water: "Borehole water",
  fenced_compound: "Fenced compound",
  security_gate: "Security gate",
  parking: "Parking space",
  wardrobe: "Fitted wardrobe",
  balcony: "Balcony",
  generator_backup: "Shared standby generator",
  pop_ceiling: "POP ceiling",
};

export type TransportAccess = "easy" | "moderate" | "limited";
export const TRANSPORT_LABELS: Record<TransportAccess, string> = {
  easy: "Easy access to public transport (demo rating)",
  moderate: "Moderate access to public transport (demo rating)",
  limited: "Limited public transport; own transport helps (demo rating)",
};

export type DemoStatus = "documents_reviewed" | "awaiting_review" | "not_reviewed";
export const DEMO_STATUS_LABELS: Record<DemoStatus, string> = {
  documents_reviewed: "Documents reviewed (simulated)",
  awaiting_review: "Awaiting review (simulated)",
  not_reviewed: "Not reviewed",
};

export const RISK_FLAG_LABELS: Record<string, string> = {
  price_far_below_area: "Rent is far below similar demonstration listings in this area",
  payment_before_inspection: "Payment is requested before any inspection",
  no_ownership_documents: "No ownership or authority-to-let documents were provided",
  cash_only: "Cash only, with no receipt or traceable payment",
  inspection_fee_demanded: "An inspection fee is demanded before viewing",
  pressure_to_pay_quickly: "Pressure to pay quickly to secure the property",
};

export type Charge = { label: string; amount: number };

export type Property = {
  code: string;
  title: string;
  area: string;
  propertyType: PropertyType;
  bedrooms: number;
  annualRent: number;
  agencyFee: number;
  legalFee: number;
  cautionDeposit: number;
  otherCharges: Charge[];
  amenities: string[];
  transportAccess: TransportAccess;
  nearUniversity: boolean;
  demoStatus: DemoStatus;
  riskFlags: string[];
  isAvailable: boolean;
  imageKeys: string[];
  description: string;
};

export type Neighbourhood = { slug: string; name: string; demoSummary: string };

export type Requirements = {
  budget: number | null;
  budgetScope: "annual_rent" | "total_upfront";
  areas: Area[];
  propertyTypes: PropertyType[];
  amenities: AmenityKey[];
  nearUniversity: boolean;
  transportImportant: boolean;
  language: "english" | "pidgin";
  /** The renter named a place that is not one of the demonstration areas. */
  outsideKnownAreas: boolean;
  /** The renter asked for a feature the listing records do not hold. */
  unrecordedFeature: boolean;
};

export function formatNaira(amount: number): string {
  return `₦${Math.round(amount).toLocaleString("en-NG")}`;
}

export function amenityLabel(key: string): string {
  return (AMENITY_LABELS as Record<string, string>)[key] ?? key;
}
