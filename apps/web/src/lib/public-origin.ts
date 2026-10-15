import type { NextRequest } from "next/server";

/** Public site origin for CSRF checks (proxy-aware on Render/Vercel). */
export function expectedRequestOrigin(request: NextRequest): string {
  const configured = process.env.WEB_PUBLIC_ORIGIN?.trim();
  if (configured) {
    try {
      return new URL(configured).origin;
    } catch {
      /* fall through */
    }
  }

  const forwardedHost = request.headers.get("x-forwarded-host");
  if (forwardedHost) {
    const host = forwardedHost.split(",")[0]?.trim();
    const proto =
      request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim() || "https";
    if (host) return `${proto}://${host}`;
  }

  const host = request.headers.get("host");
  if (host) {
    const hostOnly = host.split(",")[0]?.trim();
    if (hostOnly) {
      const proto =
        request.nextUrl.protocol === "https:" ||
        request.headers.get("x-forwarded-proto")?.includes("https")
          ? "https"
          : "http";
      return `${proto}://${hostOnly}`;
    }
  }

  return request.nextUrl.origin;
}

export function requestOriginAllowed(request: NextRequest): boolean {
  const expected = expectedRequestOrigin(request);
  const origin = request.headers.get("origin");
  if (origin) return origin === expected;

  const referer = request.headers.get("referer");
  if (!referer) return false;
  try {
    return new URL(referer).origin === expected;
  } catch {
    return false;
  }
}
