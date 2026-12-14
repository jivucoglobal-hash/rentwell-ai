import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { ensureVisitorId, readVisitorId } from "./visitor.server";

// saved_properties has no public access: the server reads and writes only the caller's own rows,
// identified by their httpOnly visitor cookie.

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
    const { count } = await supabaseAdmin
      .from("saved_properties")
      .select("*", { count: "exact", head: true })
      .eq("visitor_id", visitorId);
    if ((count ?? 0) >= 50) throw new Error("You can save up to 50 homes.");
    const { error } = await supabaseAdmin
      .from("saved_properties")
      .upsert({ visitor_id: visitorId, property_code: code });
    if (error) throw new Error(`Could not save this home: ${error.message}`);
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
