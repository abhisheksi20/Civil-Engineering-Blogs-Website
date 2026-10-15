/** HttpOnly session cookie (set by Next BFF; read by API from Cookie header). */
export const SESSION_COOKIE_NAME = "civblogs_session";

/** Readable CSRF cookie (double-submit with X-CSRF-Token header). */
export const CSRF_COOKIE_NAME = "civblogs_csrf";

export const CSRF_HEADER_NAME = "x-csrf-token";

/** Parse a Cookie request header into name → value (first occurrence wins). */
export function parseCookieHeader(header: string | undefined): Record<string, string> {
  if (!header) return {};
  const out: Record<string, string> = {};
  for (const part of header.split(";")) {
    const eq = part.indexOf("=");
    if (eq === -1) continue;
    const name = part.slice(0, eq).trim();
    if (!name || name in out) continue;
    out[name] = decodeURIComponent(part.slice(eq + 1).trim());
  }
  return out;
}
