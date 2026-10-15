import type { FastifyRequest } from "fastify";
import { describe, expect, it } from "vitest";
import { SESSION_COOKIE_NAME } from "@civblogs/shared";
import { getBearerSessionToken, getSessionIdFromRequest } from "./auth-token.js";

function mockRequest(headers: Record<string, string> = {}): FastifyRequest {
  return { headers } as FastifyRequest;
}

describe("getBearerSessionToken", () => {
  it("returns null when header is missing", () => {
    expect(getBearerSessionToken(mockRequest())).toBeNull();
  });

  it("returns null for non-Bearer scheme", () => {
    expect(getBearerSessionToken(mockRequest({ authorization: "Basic abc" }))).toBeNull();
  });

  it("returns null for empty token", () => {
    expect(getBearerSessionToken(mockRequest({ authorization: "Bearer   " }))).toBeNull();
  });

  it("extracts session id from Bearer header", () => {
    expect(getBearerSessionToken(mockRequest({ authorization: "Bearer session-id-123" }))).toBe(
      "session-id-123",
    );
  });
});

describe("getSessionIdFromRequest", () => {
  it("prefers Bearer over cookie", () => {
    expect(
      getSessionIdFromRequest(
        mockRequest({
          authorization: "Bearer from-header",
          cookie: `${SESSION_COOKIE_NAME}=from-cookie`,
        }),
      ),
    ).toBe("from-header");
  });

  it("reads session from cookie when Bearer absent", () => {
    expect(
      getSessionIdFromRequest(
        mockRequest({ cookie: `${SESSION_COOKIE_NAME}=cookie-session` }),
      ),
    ).toBe("cookie-session");
  });
});
