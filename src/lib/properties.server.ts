import { createClient } from "@supabase/supabase-js";
import { z } from "zod";

import type { Database, Tables } from "@/integrations/supabase/types";
import type { DemoStatus, Neighbourhood, Property, PropertyType, TransportAccess } from "./domain";

// Public, read-only access to the demonstration records (RLS allows anonymous reads only).
function publicClient() {
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"]!;
  return createClient<Database>(process.env["SUPABASE_URL"]!, key, {
    auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => {
        const headers = new Headers(init?.headers);
        if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) {
          headers.delete("Authorization");
        }
        headers.set("apikey", key);
        return fetch(input, { ...init, headers });
      },
    },
  });
}

const chargesSchema = z.array(z.object({ label: z.string(), amount: z.number() }));

function toProperty(row: Tables<"properties">): Property {
  const charges = chargesSchema.safeParse(row.other_charges);
  return {
    code: row.code,
    title: row.title,
    area: row.area,
    propertyType: row.property_type as PropertyType,
    bedrooms: row.bedrooms,
    annualRent: row.annual_rent,
    agencyFee: row.agency_fee,
    legalFee: row.legal_fee,
    cautionDeposit: row.caution_deposit,
    otherCharges: charges.success ? charges.data : [],
    amenities: row.amenities,
    transportAccess: row.transport_access as TransportAccess,
    nearUniversity: row.near_university,
    demoStatus: row.demo_status as DemoStatus,
    riskFlags: row.risk_flags,
    isAvailable: row.is_available,
    imageKeys: row.image_keys,
    description: row.description,
  };
}

export async function fetchProperties(): Promise<Property[]> {
  const { data, error } = await publicClient().from("properties").select("*").order("code");
  if (error) {
    console.error("Could not load demonstration listings", error);
    throw new Error("Could not load demonstration listings.");
  }
  return data.map(toProperty);
}

/** Search only ever recommends available records, so the filter runs in the database. */
export async function fetchAvailableProperties(): Promise<Property[]> {
  const { data, error } = await publicClient()
    .from("properties")
    .select("*")
    .eq("is_available", true)
    .order("code");
  if (error) {
    console.error("Could not load demonstration listings", error);
    throw new Error("Could not load demonstration listings.");
  }
  return data.map(toProperty);
}

export async function fetchProperty(code: string): Promise<Property | null> {
  const { data, error } = await publicClient()
    .from("properties")
    .select("*")
    .eq("code", code)
    .maybeSingle();
  if (error) {
    console.error("Could not load the listing", error);
    throw new Error("Could not load the listing.");
  }
  return data ? toProperty(data) : null;
}

export async function fetchNeighbourhoods(): Promise<Neighbourhood[]> {
  const { data, error } = await publicClient().from("neighbourhoods").select("*").order("name");
  if (error) {
    console.error("Could not load neighbourhoods", error);
    throw new Error("Could not load neighbourhoods.");
  }
  return data.map((n) => ({ slug: n.slug, name: n.name, demoSummary: n.demo_summary }));
}
