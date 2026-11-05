import type { FastifyPluginAsync, FastifyReply, FastifyRequest } from "fastify";
import fp from "fastify-plugin";
import { AppError } from "../../shared/errors/app-error.js";
import { getSessionIdFromRequest } from "./auth-token.js";
import { getUserBySessionId } from "./services/auth.service.js";

export type AuthUser = {
  id: string;
  email: string | null;
  username: string;
  displayName: string;
  slug: string;
  bio: string;
  headline: string;
  avatar: unknown;
  role: string;
  createdAt?: Date;
};

declare module "fastify" {
  interface FastifyRequest {
    currentUser: AuthUser | null;
  }
}

const authPluginImpl: FastifyPluginAsync = async (app) => {
  app.decorateRequest("currentUser", null);

  app.addHook("preHandler", async (request: FastifyRequest) => {
    const sessionId = getSessionIdFromRequest(request);
    if (!sessionId) {
      request.currentUser = null;
      return;
    }
    request.currentUser = await getUserBySessionId(sessionId);
  });
};

/** Must use fastify-plugin so the session hook runs on all sibling route plugins. */
export const authPlugin = fp(authPluginImpl, { name: "civblogs-auth" });

export function requireAuth(request: FastifyRequest, _reply: FastifyReply) {
  if (!request.currentUser) {
    throw new AppError(401, "Authentication required", "UNAUTHORIZED");
  }
  return request.currentUser;
}

export function requireAdmin(request: FastifyRequest, reply: FastifyReply) {
  const user = requireAuth(request, reply);
  if (user.role !== "admin") {
    throw new AppError(403, "Admin access required", "FORBIDDEN");
  }
  return user;
}
