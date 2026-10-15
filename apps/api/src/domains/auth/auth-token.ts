import { parseCookieHeader, SESSION_COOKIE_NAME } from "@civblogs/shared";
import type { FastifyRequest } from "fastify";

export function getBearerSessionToken(request: FastifyRequest): string | null {
  const header = request.headers.authorization;
  if (!header?.startsWith("Bearer ")) return null;
  const token = header.slice("Bearer ".length).trim();
  return token || null;
}

/** Session id from Authorization Bearer (tests, legacy) or HttpOnly session cookie. */
export function getSessionIdFromRequest(request: FastifyRequest): string | null {
  const bearer = getBearerSessionToken(request);
  if (bearer) return bearer;

  const cookies = parseCookieHeader(request.headers.cookie);
  const fromCookie = cookies[SESSION_COOKIE_NAME]?.trim();
  return fromCookie || null;
}
