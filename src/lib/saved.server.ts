import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { ensureVisitorId, readVisitorId, usageKey } from "./visitor.server";

// saved_properties has no public access: the server reads and writes only the caller's own rows,
// identified by their httpOnly visitor cookie. Saves are capped per browser and per network.

export async function listSavedCodes(): Promise<string[]> {
  const visitorId = readVisitorId();
  if (!visitorId) return [];
  const { data, error } = await supabaseAdmin
    .from("saved_properties")
    .select("property_code")
    .eq("visitor_id", visitorId)
    .order("created_at");
  if (error) throw new Error(`Could not load saved homes: ${error.message}`);
  return data.map((r) => r.property_code);
}

export async function setSaved(code: string, saved: boolean): Promise<string[]> {
  const visitorId = ensureVisitorId();
  if (saved) {
    // One locked database step enforces the caps per browser and per network, so a caller
    // who drops the cookie does not get a fresh allowance.
    const { data: outcome, error } = await supabaseAdmin.rpc("save_property", {
      p_visitor_id: visitorId,
      p_property_code: code,
      p_network_key: await usageKey(),
    });
    if (error) throw new Error(`Could not save this home: ${error.message}`);
    if (outcome === "visitor_limit") throw new Error("You can save up to 50 homes.");
    if (outcome === "network_limit")
      throw new Error("Too many homes have been saved from this network.");
  } else {
    const { error } = await supabaseAdmin
      .from("saved_properties")
      .delete()
      .eq("visitor_id", visitorId)
      .eq("property_code", code);
    if (error) throw new Error(`Could not remove this home: ${error.message}`);
  }
  const { data } = await supabaseAdmin
    .from("saved_properties")
    .select("property_code")
    .eq("visitor_id", visitorId)
    .order("created_at");
  return (data ?? []).map((r) => r.property_code);
}
