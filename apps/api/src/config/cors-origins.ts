import type { Env } from "./env.js";

/** Comma-separated WEB_ORIGIN values, e.g. http://localhost:3000,http://192.168.1.38:3000 */
export function parseWebOrigins(webOrigin: string): string[] {
  return webOrigin
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

function isPrivateDevOrigin(origin: string): boolean {
  try {
    const { hostname } = new URL(origin);
    if (hostname === "localhost" || hostname === "127.0.0.1") return true;
    if (/^192\.168\.\d{1,3}\.\d{1,3}$/.test(hostname)) return true;
    if (/^10\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(hostname)) return true;
    return false;
  } catch {
    return false;
  }
}

export function corsOriginAllowed(env: Env, origin: string | undefined): boolean {
  if (!origin) return true;
  const allowed = parseWebOrigins(env.WEB_ORIGIN);
  if (allowed.includes(origin)) return true;
  if (env.NODE_ENV === "development" && isPrivateDevOrigin(origin)) return true;
  return false;
}
