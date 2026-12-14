import type { SearchResult } from "./search.server";

// Browser-only cache of AI search answers for the current tab, so reloading a results page
// does not spend another AI request. Only AI-mode answers are kept; basic-mode answers are
// retried so the AI is used again as soon as it is available.

const PREFIX = "rw-search:v2:";
const MAX_AGE_MS = 30 * 60 * 1000;

type Entry = { savedAt: number; result: SearchResult };

export function readCachedSearch(query: string, now = Date.now()): SearchResult | null {
  try {
    const raw = window.sessionStorage.getItem(PREFIX + query);
    if (!raw) return null;
    const entry = JSON.parse(raw) as Entry;
    if (typeof entry.savedAt !== "number" || now - entry.savedAt > MAX_AGE_MS) return null;
    return entry.result;
  } catch {
    return null;
  }
}

export function cacheSearch(query: string, result: SearchResult, now = Date.now()): void {
  if (result.mode !== "ai") return;
  try {
    const entry: Entry = { savedAt: now, result };
    window.sessionStorage.setItem(PREFIX + query, JSON.stringify(entry));
  } catch {
    // Storage can be full or blocked; the search still works without the cache.
  }
}
