import type { FastifyRequest } from "fastify";
import { describe, expect, it } from "vitest";
import { getBearerSessionToken } from "./auth-token.js";

function mockRequest(authorization?: string): FastifyRequest {
  return {
    headers: authorization ? { authorization } : {},
  } as FastifyRequest;
}

describe("getBearerSessionToken", () => {
  it("returns null when header is missing", () => {
    expect(getBearerSessionToken(mockRequest())).toBeNull();
  });

  it("returns null for non-Bearer scheme", () => {
    expect(getBearerSessionToken(mockRequest("Basic abc"))).toBeNull();
  });

  it("returns null for empty token", () => {
    expect(getBearerSessionToken(mockRequest("Bearer   "))).toBeNull();
  });

  it("extracts session id from Bearer header", () => {
    expect(getBearerSessionToken(mockRequest("Bearer session-id-123"))).toBe(
      "session-id-123",
    );
  });
});
