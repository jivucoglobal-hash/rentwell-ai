import { getCookie, getRequestHeader, getRequestIP, setCookie } from "@tanstack/react-start/server";

const COOKIE = "rw_visitor";
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Anonymous visitor id kept in an httpOnly cookie. There are no accounts in this demo. */
export function readVisitorId(): string | null {
  const value = getCookie(COOKIE);
  return value && UUID.test(value) ? value : null;
}

export function ensureVisitorId(): string {
  const existing = readVisitorId();
  if (existing) return existing;
  const id = crypto.randomUUID();
  setCookie(COOKIE, id, {
    httpOnly: true,
    secure: true,
    sameSite: "none", // the preview runs in an iframe, which drops Lax cookies
    maxAge: 60 * 60 * 24 * 90,
    path: "/",
  });
  return id;
}

/**
 * Key for the AI limits and the saved-homes cap: the caller's network address, hashed. A cookie is never used here,
 * because a caller can drop it (or race it with simultaneous first requests) to get a fresh
 * allowance. If the address is unknown, all such callers share one allowance.
 */
export async function usageKey(): Promise<string> {
  const ip = getRequestHeader("cf-connecting-ip") ?? getRequestIP({ xForwardedFor: true });
  if (!ip) return "network:unknown";
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(`rentwell-ai:${ip}`),
  );
  const hex = [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
  return `ip:${hex.slice(0, 32)}`;
}
