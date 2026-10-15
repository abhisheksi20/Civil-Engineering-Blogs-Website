import {
  CSRF_COOKIE_NAME,
  CSRF_HEADER_NAME,
  SESSION_COOKIE_NAME,
} from "@civblogs/shared";
import { NextResponse, type NextRequest } from "next/server";

const MUTATING = new Set(["POST", "PUT", "PATCH", "DELETE"]);

const CSRF_EXEMPT_API = new Set(["auth/login", "auth/register"]);

const PROTECTED_PREFIXES = ["/write", "/bookmarks"];

function generateCsrfToken(): string {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

function cookieSecure(): boolean {
  return process.env.NODE_ENV === "production";
}

function appendCsrfCookie(response: NextResponse, token: string): void {
  response.cookies.set(CSRF_COOKIE_NAME, token, {
    path: "/",
    sameSite: "lax",
    secure: cookieSecure(),
    maxAge: 86400,
    httpOnly: false,
  });
}

function ensureCsrfCookie(request: NextRequest, response: NextResponse): void {
  const existing = request.cookies.get(CSRF_COOKIE_NAME)?.value;
  if (existing) return;
  appendCsrfCookie(response, generateCsrfToken());
}

function requestOriginAllowed(request: NextRequest): boolean {
  const expected = request.nextUrl.origin;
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

function validateCsrf(request: NextRequest): boolean {
  const header = request.headers.get(CSRF_HEADER_NAME);
  const cookie = request.cookies.get(CSRF_COOKIE_NAME)?.value;
  if (!header || !cookie) return false;
  return header === cookie;
}

function injectSessionAuthorization(request: NextRequest): Headers {
  const headers = new Headers(request.headers);
  const session = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  if (session && !headers.get("authorization")) {
    headers.set("authorization", `Bearer ${session}`);
  }
  return headers;
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  for (const prefix of PROTECTED_PREFIXES) {
    if (pathname === prefix || pathname.startsWith(`${prefix}/`)) {
      if (!request.cookies.get(SESSION_COOKIE_NAME)?.value) {
        const login = new URL("/login", request.url);
        login.searchParams.set("next", pathname);
        return NextResponse.redirect(login);
      }
    }
  }

  if (pathname.startsWith("/api/")) {
    const apiPath = pathname.slice("/api/".length);
    const method = request.method;

    if (MUTATING.has(method)) {
      if (!CSRF_EXEMPT_API.has(apiPath)) {
        if (!requestOriginAllowed(request)) {
          return NextResponse.json(
            { error: { code: "FORBIDDEN", message: "Invalid origin" } },
            { status: 403 },
          );
        }
        if (!validateCsrf(request)) {
          return NextResponse.json(
            { error: { code: "FORBIDDEN", message: "Invalid CSRF token" } },
            { status: 403 },
          );
        }
      }
    }

    const response = NextResponse.next({
      request: { headers: injectSessionAuthorization(request) },
    });
    ensureCsrfCookie(request, response);
    return response;
  }

  const response = NextResponse.next();
  ensureCsrfCookie(request, response);
  return response;
}

export const config = {
  matcher: [
    "/api/:path*",
    "/write",
    "/write/:path*",
    "/bookmarks",
    "/bookmarks/:path*",
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
