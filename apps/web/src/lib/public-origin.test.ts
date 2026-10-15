import type { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";
import { expectedRequestOrigin, requestOriginAllowed } from "./public-origin";

function mockRequest(
  url: string,
  headers: Record<string, string> = {},
): NextRequest {
  return {
    nextUrl: new URL(url),
    headers: new Headers(headers),
  } as NextRequest;
}

describe("expectedRequestOrigin", () => {
  it("uses x-forwarded-host and x-forwarded-proto behind a proxy", () => {
    const req = mockRequest("http://0.0.0.0:10000/api/auth/logout", {
      "x-forwarded-host": "civblogs-web.onrender.com",
      "x-forwarded-proto": "https",
    });
    expect(expectedRequestOrigin(req)).toBe("https://civblogs-web.onrender.com");
  });

  it("matches browser Origin on proxied POST", () => {
    const req = mockRequest("http://127.0.0.1:3000/api/auth/logout", {
      "x-forwarded-host": "civblogs-web.onrender.com",
      "x-forwarded-proto": "https",
      origin: "https://civblogs-web.onrender.com",
    });
    expect(requestOriginAllowed(req)).toBe(true);
  });
});
