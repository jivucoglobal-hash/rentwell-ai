import { z } from "zod";

import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { AMENITY_KEYS, AREAS, PROPERTY_TYPES, type Requirements } from "./domain";
import { usageKey } from "./visitor.server";

// Server-side guards around AI use: adjustable settings, usage limits and the shared answer cache.
// Every table here is private; only this server code reads or writes it.

export type AiSettings = {
  /** Longest wait for the AI to read a request before basic search takes over. */
  readTimeoutMs: number;
  /** Longest wait for the AI-written explanation before results are shown without it. */
  explainTimeoutMs: number;
  /** How long an AI answer for an identical request is reused. 0 turns reuse off. */
  cacheMinutes: number;
};

export const DEFAULT_AI_SETTINGS: AiSettings = {
  readTimeoutMs: 10_000,
  explainTimeoutMs: 8_000,
  cacheMinutes: 30,
};

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/** Reads the owner-adjustable settings. Falls back to the defaults if they cannot be read. */
export async function loadAiSettings(): Promise<AiSettings> {
  try {
    const { data, error } = await supabaseAdmin.from("app_settings").select("key, value");
    if (error || !data) return DEFAULT_AI_SETTINGS;
    const byKey = new Map(data.map((row) => [row.key, row.value]));
    const read = (key: string, fallback: number) => {
      const value = byKey.get(key);
      return typeof value === "number" && Number.isFinite(value) ? value : fallback;
    };
    return {
      readTimeoutMs: clamp(
        read("ai_read_timeout_ms", DEFAULT_AI_SETTINGS.readTimeoutMs),
        1_000,
        60_000,
      ),
      explainTimeoutMs: clamp(
        read("ai_explain_timeout_ms", DEFAULT_AI_SETTINGS.explainTimeoutMs),
        1_000,
        60_000,
      ),
      cacheMinutes: clamp(read("ai_cache_minutes", DEFAULT_AI_SETTINGS.cacheMinutes), 0, 1_440),
    };
  } catch {
    return DEFAULT_AI_SETTINGS;
  }
}

export type Allowance = "ok" | "visitor_limit" | "platform_limit" | "burst_limit";

/** Counts one AI request against the daily and per-minute limits, in one locked database step. */
export async function consumeAiRequest(): Promise<Allowance> {
  const { data, error } = await supabaseAdmin.rpc("consume_ai_request", {
    p_visitor_key: await usageKey(),
  });
  if (error) throw new Error(`Usage check failed: ${error.message}`);
  return data === "visitor_limit" || data === "platform_limit" || data === "burst_limit"
    ? data
    : "ok";
}

/** Change this whenever the AI instructions change, so answers read under old instructions are not reused. */
const ANSWER_VERSION = "2";

/** Fingerprint of a request, so identical requests share one AI answer without storing the text. */
export async function queryFingerprint(query: string): Promise<string> {
  const normalised = query.toLowerCase().replace(/\s+/g, " ").trim();
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(`rentwell-ai:${ANSWER_VERSION}:${normalised}`),
  );
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

const requirementsSchema = z.object({
  budget: z.number().nullable(),
  budgetScope: z.enum(["annual_rent", "total_upfront"]),
  areas: z.array(z.enum(AREAS)),
  propertyTypes: z.array(z.enum(PROPERTY_TYPES)),
  amenities: z.array(z.enum(AMENITY_KEYS)),
  nearUniversity: z.boolean(),
  transportImportant: z.boolean(),
  language: z.enum(["english", "pidgin"]),
  outsideKnownAreas: z.boolean(),
  unrecordedFeature: z.boolean(),
});

export type CachedAnswer = {
  requirements: Requirements;
  isHousingRequest: boolean;
  /** The exact records the explanation was written from; it is reused only if they are unchanged. */
  facts: string | null;
  summary: string | null;
};

export async function readCachedAnswer(
  fingerprint: string,
  cacheMinutes: number,
  now = Date.now(),
): Promise<CachedAnswer | null> {
  if (cacheMinutes <= 0) return null;
  try {
    const { data, error } = await supabaseAdmin
      .from("ai_search_cache")
      .select("requirements, is_housing_request, facts, summary, created_at")
      .eq("query_hash", fingerprint)
      .maybeSingle();
    if (error || !data) return null;
    if (now - new Date(data.created_at).getTime() > cacheMinutes * 60_000) return null;
    const requirements = requirementsSchema.safeParse(data.requirements);
    if (!requirements.success) return null;
    return {
      requirements: requirements.data,
      isHousingRequest: data.is_housing_request,
      facts: data.facts,
      summary: data.summary,
    };
  } catch {
    return null;
  }
}

export async function writeCachedAnswer(fingerprint: string, answer: CachedAnswer): Promise<void> {
  try {
    const { error } = await supabaseAdmin.from("ai_search_cache").upsert({
      query_hash: fingerprint,
      requirements: answer.requirements,
      is_housing_request: answer.isHousingRequest,
      facts: answer.facts,
      summary: answer.summary,
      created_at: new Date().toISOString(),
    });
    if (error) console.error("Could not store the AI answer for reuse", error.message);
  } catch (error) {
    console.error("Could not store the AI answer for reuse", error);
  }
}
