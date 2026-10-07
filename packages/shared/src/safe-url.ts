const BLOCKED_SCHEMES = new Set(["javascript", "data", "vbscript", "file"]);

/** Reject javascript:, data:, vbscript:, etc. (no DOM `URL` — shared package uses ES2022 lib only). */
export function isSafeHref(href: string): boolean {
  const trimmed = href.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith("//")) return false;

  const schemeMatch = trimmed.match(/^([a-z][a-z0-9+.-]*):/i);
  if (!schemeMatch) {
    return trimmed.startsWith("/") && !trimmed.startsWith("//");
  }

  const scheme = schemeMatch[1].toLowerCase();
  if (BLOCKED_SCHEMES.has(scheme)) return false;
  if (scheme === "http" || scheme === "https" || scheme === "mailto") return true;
  return false;
}
