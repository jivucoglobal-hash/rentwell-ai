/**
 * Reads one value from a page address as text.
 *
 * The router turns `?q=12345` into the number 12345 and `?q=true` into a boolean before the
 * page sees it, so a hand-typed address can hold something other than text. Numbers and
 * true/false are read as the text the visitor typed; anything else (lists, objects, nothing)
 * counts as not given, so a malformed address shows the page's normal empty state.
 */
export function paramText(value: unknown): string | undefined {
  if (typeof value === "string") return value === "" ? undefined : value;
  if (typeof value === "number" && Number.isFinite(value)) return String(value);
  if (typeof value === "boolean") return String(value);
  return undefined;
}

/**
 * Reads the named address values as text. A value that is not text is set to `undefined`
 * rather than left out, so the unreadable original can never reach the page.
 */
export function textParams<const K extends string>(
  search: Record<string, unknown>,
  keys: readonly K[],
): Partial<Record<K, string | undefined>> {
  const result: Partial<Record<K, string | undefined>> = {};
  for (const key of keys) result[key] = paramText(search[key]);
  return result;
}
