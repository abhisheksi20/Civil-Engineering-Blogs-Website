import { type NextRequest, NextResponse } from "next/server";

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

async function proxyRequest(request: NextRequest, pathSegments: string[]) {
  if (!isValidProxyPath(pathSegments)) {
    return NextResponse.json(
      { error: { code: "BAD_REQUEST", message: "Invalid API path" } },
      { status: 400 },
    );
  }

  const path = pathSegments.join("/");
  const url = `${API_ORIGIN}/api/${path}${request.nextUrl.search}`;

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

  const hasBody = !["GET", "HEAD"].includes(request.method);
  const upstream = await fetch(url, {
    method: request.method,
    headers,
    body: hasBody ? await request.arrayBuffer() : undefined,
  });

  // Buffer body so Content-Length matches bytes (streaming + copied headers can truncate JSON).
  const body =
    upstream.status === 204 || upstream.status === 205
      ? null
      : await upstream.arrayBuffer();

  const response = new NextResponse(body, {
    status: upstream.status,
    statusText: upstream.statusText,
  });

  upstream.headers.forEach((value, key) => {
    const lower = key.toLowerCase();
    if (
      lower === "transfer-encoding" ||
      lower === "content-length" ||
      lower === "content-encoding"
    ) {
      return;
    }
    response.headers.set(key, value);
  });

  response.headers.set("Cache-Control", "no-store, private");
  response.headers.set("Vary", "Authorization");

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
