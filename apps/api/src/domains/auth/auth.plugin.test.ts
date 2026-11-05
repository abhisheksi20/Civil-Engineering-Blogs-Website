import type { FastifyReply, FastifyRequest } from "fastify";
import { describe, expect, it } from "vitest";
import { AppError } from "../../shared/errors/app-error.js";
import { requireAdmin, requireAuth, type AuthUser } from "./auth.plugin.js";

const mockUser: AuthUser = {
  id: "u1",
  email: "a@b.com",
  username: "user",
  displayName: "User",
  slug: "user",
  bio: "",
  headline: "",
  avatar: null,
  role: "user",
};

function requestWithUser(user: AuthUser | null): FastifyRequest {
  return { currentUser: user } as FastifyRequest;
}

const reply = {} as FastifyReply;

describe("requireAuth", () => {
  it("returns user when authenticated", () => {
    expect(requireAuth(requestWithUser(mockUser), reply)).toEqual(mockUser);
  });

  it("throws UNAUTHORIZED when not authenticated", () => {
    expect(() => requireAuth(requestWithUser(null), reply)).toThrow(AppError);
    try {
      requireAuth(requestWithUser(null), reply);
    } catch (e) {
      expect(e).toMatchObject({ statusCode: 401, code: "UNAUTHORIZED" });
    }
  });
});

describe("requireAdmin", () => {
  it("throws FORBIDDEN for non-admin", () => {
    expect(() => requireAdmin(requestWithUser(mockUser), reply)).toThrow(AppError);
    try {
      requireAdmin(requestWithUser(mockUser), reply);
    } catch (e) {
      expect(e).toMatchObject({ statusCode: 403, code: "FORBIDDEN" });
    }
  });

  it("returns admin user", () => {
    const admin = { ...mockUser, role: "admin" };
    expect(requireAdmin(requestWithUser(admin), reply)).toEqual(admin);
  });
});
