import type { FastifyReply, FastifyRequest } from "fastify";
import { loginSchema, registerSchema } from "@civblogs/shared";
import { parseBody } from "../../../shared/validation/parse.js";
import { getSessionIdFromRequest } from "../auth-token.js";
import {
  authenticateUser,
  createSession,
  destroySession,
  registerUser,
} from "../services/auth.service.js";

export async function registerController(_request: FastifyRequest, reply: FastifyReply) {
  const body = parseBody(registerSchema, _request);
  const user = await registerUser(body);
  const session = await createSession(user.id);
  return reply.status(201).send({ user, sessionToken: session.sessionId });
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

export async function meController(request: FastifyRequest, reply: FastifyReply) {
  if (!request.currentUser) {
    return reply.status(401).send({
      error: { code: "UNAUTHORIZED", message: "Not authenticated" },
    });
  }
  return reply.send({ user: request.currentUser });
}
