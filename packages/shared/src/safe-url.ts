const ALLOWED_PROTOCOLS = new Set(["http:", "https:", "mailto:"]);

/** Reject javascript:, data:, vbscript:, etc. */
export function isSafeHref(href: string): boolean {
  const trimmed = href.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith("//")) return false;
  try {
    const url = new URL(trimmed, "https://example.invalid");
    return ALLOWED_PROTOCOLS.has(url.protocol);
  } catch {
    return false;
  }
}
