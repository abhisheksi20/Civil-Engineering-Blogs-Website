import type { FastifyReply, FastifyRequest } from "fastify";
import {
  deleteAccountSchema,
  emailVerificationPreviewQuerySchema,
  emailVerificationRequestSchema,
  loginSchema,
  registerSchema,
} from "@civblogs/shared";
import { env } from "../../../config/env.js";
import { parseBody, parseQuery } from "../../../shared/validation/parse.js";
import { readDevEmailCode } from "../email-delivery.js";
import { getSessionIdFromRequest } from "../auth-token.js";
import { requireAuth } from "../auth.plugin.js";
import {
  authenticateUser,
  createSession,
  deleteAccount,
  destroySession,
  registerUser,
} from "../services/auth.service.js";
import { requestEmailVerification } from "../services/email-verification.service.js";

export async function registerController(_request: FastifyRequest, reply: FastifyReply) {
  const body = parseBody(registerSchema, _request);
  const user = await registerUser(body);
  const session = await createSession(user.id);
  return reply.status(201).send({ user, sessionToken: session.sessionId });
}

export async function requestEmailVerificationController(
  request: FastifyRequest,
  reply: FastifyReply,
) {
  const body = parseBody(emailVerificationRequestSchema, request);
  const result = await requestEmailVerification(body.email);
  return reply.send(result);
}

export async function emailVerificationPreviewController(
  request: FastifyRequest,
  reply: FastifyReply,
) {
  if (env.NODE_ENV === "production") {
    return reply.status(404).send({
      error: { code: "NOT_FOUND", message: "Not found" },
    });
  }
  const query = parseQuery(emailVerificationPreviewQuerySchema, request);
  const code = readDevEmailCode(query.email);
  if (!code) {
    return reply.status(404).send({
      error: { code: "NOT_FOUND", message: "No verification code for that email" },
    });
  }
  return reply.send({ code });
}

export async function loginController(_request: FastifyRequest, reply: FastifyReply) {
  const body = parseBody(loginSchema, _request);
  const user = await authenticateUser(body);
  const session = await createSession(user.id);
  return reply.send({ user, sessionToken: session.sessionId });
}

export async function logoutController(request: FastifyRequest, reply: FastifyReply) {
  const sessionId = getSessionIdFromRequest(request);
  if (sessionId) await destroySession(sessionId);
  return reply.status(204).send();
}

export async function deleteAccountController(request: FastifyRequest, reply: FastifyReply) {
  const user = requireAuth(request, reply);
  const body = parseBody(deleteAccountSchema, request);
  await deleteAccount(user.id, body.username);
  return reply.status(204).send();
}

export async function meController(request: FastifyRequest, reply: FastifyReply) {
  if (!request.currentUser) {
    return reply.status(401).send({
      error: { code: "UNAUTHORIZED", message: "Not authenticated" },
    });
  }
  return reply.send({ user: request.currentUser });
}
