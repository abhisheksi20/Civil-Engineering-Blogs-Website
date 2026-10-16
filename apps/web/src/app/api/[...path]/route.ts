import { SESSION_COOKIE_NAME } from "@civblogs/shared";
import { type NextRequest, NextResponse } from "next/server";
import { appendClearSessionCookie, appendSessionCookie } from "@/lib/session-cookie";

const API_ORIGIN =
  process.env.API_URL ??
  process.env.NEXT_PUBLIC_API_URL ??
  "http://localhost:4000";

export const dynamic = "force-dynamic";

const MAX_PROXY_SEGMENTS = 12;
const MAX_SEGMENT_LENGTH = 120;

function isValidProxyPath(segments: string[]): boolean {
  if (segments.length === 0 || segments.length > MAX_PROXY_SEGMENTS) return false;
  return segments.every(
    (segment) =>
      segment.length > 0 &&
      segment.length <= MAX_SEGMENT_LENGTH &&
      segment !== "." &&
      segment !== ".." &&
      !segment.includes("\\") &&
      !/%2e/i.test(segment),
  );
}

type AuthSuccessBody = {
  user?: unknown;
  sessionToken?: string;
};

async function proxyRequest(request: NextRequest, pathSegments: string[]) {
  if (!isValidProxyPath(pathSegments)) {
    return NextResponse.json(
      { error: { code: "BAD_REQUEST", message: "Invalid API path" } },
      { status: 400 },
    );
  }

  const path = pathSegments.join("/");
  const url = `${API_ORIGIN}/api/${path}${request.nextUrl.search}`;
  const hadSessionCookie = Boolean(request.cookies.get(SESSION_COOKIE_NAME)?.value);

  const headers = new Headers();
  request.headers.forEach((value, key) => {
    const lower = key.toLowerCase();
    if (
      lower === "host" ||
      lower === "connection" ||
      lower === "content-length" ||
      lower === "origin" ||
      lower === "referer"
    ) {
      return;
    }
    headers.set(key, value);
  });

  const authorization = request.headers.get("authorization");
  if (authorization) {
    headers.set("authorization", authorization);
  }

  const cookieHeader = request.headers.get("cookie");
  if (cookieHeader) {
    headers.set("cookie", cookieHeader);
  }

  const hasBody = !["GET", "HEAD"].includes(request.method);
  const upstream = await fetch(url, {
    method: request.method,
    headers,
    body: hasBody ? await request.arrayBuffer() : undefined,
  });

  const bodyBuffer =
    upstream.status === 204 || upstream.status === 205
      ? null
      : await upstream.arrayBuffer();

  const isAuthLogin = path === "auth/login" && request.method === "POST";
  const isAuthRegister = path === "auth/register" && request.method === "POST";
  const isAuthLogout = path === "auth/logout" && request.method === "POST";
  const isAccountDelete = path === "auth/account" && request.method === "DELETE";

  let responseBody: ArrayBuffer | null = bodyBuffer;

  if (
    bodyBuffer &&
    upstream.ok &&
    (isAuthLogin || isAuthRegister)
  ) {
    try {
      const parsed = JSON.parse(new TextDecoder().decode(bodyBuffer)) as AuthSuccessBody;
      if (parsed.sessionToken && parsed.user) {
        const sanitized = JSON.stringify({ user: parsed.user });
        responseBody = new TextEncoder().encode(sanitized).buffer;
      }
    } catch {
      /* pass through upstream body */
    }
  }

  const response = new NextResponse(responseBody, {
    status: upstream.status,
    statusText: upstream.statusText,
  });

  upstream.headers.forEach((value, key) => {
    const lower = key.toLowerCase();
    if (
      lower === "transfer-encoding" ||
      lower === "content-length" ||
      lower === "content-encoding" ||
      lower === "set-cookie"
    ) {
      return;
    }
    response.headers.set(key, value);
  });

  if (bodyBuffer && upstream.ok && (isAuthLogin || isAuthRegister)) {
    try {
      const parsed = JSON.parse(new TextDecoder().decode(bodyBuffer)) as AuthSuccessBody;
      if (parsed.sessionToken) {
        appendSessionCookie(response.headers, parsed.sessionToken);
      }
    } catch {
      /* ignore */
    }
  }

  if ((isAuthLogout || isAccountDelete) && upstream.ok) {
    appendClearSessionCookie(response.headers);
  }

  if (upstream.status === 401 && hadSessionCookie) {
    appendClearSessionCookie(response.headers);
  }

  response.headers.set("Cache-Control", "no-store, private");
  response.headers.set("Vary", "Authorization, Cookie");

  return response;
}

type RouteContext = { params: Promise<{ path: string[] }> };

async function handle(request: NextRequest, context: RouteContext) {
  const { path } = await context.params;
  return proxyRequest(request, path);
}

export const GET = handle;
export const POST = handle;
export const PUT = handle;
export const PATCH = handle;
export const DELETE = handle;
