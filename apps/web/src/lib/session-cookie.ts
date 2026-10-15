import { SESSION_COOKIE_NAME } from "@civblogs/shared";

const DEFAULT_SESSION_TTL_DAYS = 14;

function sessionMaxAgeSeconds(): number {
  const days = Number(process.env.SESSION_TTL_DAYS ?? DEFAULT_SESSION_TTL_DAYS);
  if (!Number.isFinite(days) || days <= 0) return DEFAULT_SESSION_TTL_DAYS * 86400;
  return Math.floor(days * 86400);
}

function cookieSecure(): boolean {
  return process.env.NODE_ENV === "production";
}

/** Set HttpOnly session cookie on the Next response. */
export function appendSessionCookie(response: Headers, sessionId: string): void {
  const parts = [
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(sessionId)}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
    `Max-Age=${sessionMaxAgeSeconds()}`,
  ];
  if (cookieSecure()) parts.push("Secure");
  response.append("Set-Cookie", parts.join("; "));
}

/** Clear session cookie. */
export function appendClearSessionCookie(response: Headers): void {
  const parts = [
    `${SESSION_COOKIE_NAME}=`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
    "Max-Age=0",
  ];
  if (cookieSecure()) parts.push("Secure");
  response.append("Set-Cookie", parts.join("; "));
}
