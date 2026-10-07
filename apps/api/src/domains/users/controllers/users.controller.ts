import type { FastifyReply, FastifyRequest } from "fastify";
import { updateProfileSchema } from "@civblogs/shared";
import { z } from "zod";
import { parseBody, parseParams } from "../../../shared/validation/parse.js";
import { requireAuth, requireAdmin } from "../../auth/auth.plugin.js";
import { getUserBySlug, suspendUser, updateProfile } from "../services/users.service.js";

const slugParams = z.object({ slug: z.string().min(1) });
const idParams = z.object({ id: z.string().min(1) });

export async function getPublicProfileController(
  request: FastifyRequest,
  reply: FastifyReply,
) {
  const { slug } = parseParams(slugParams, request);
  const user = await getUserBySlug(slug);
  return reply.send({ user });
}

export async function updateMeController(request: FastifyRequest, reply: FastifyReply) {
  const authUser = requireAuth(request, reply);
  const body = parseBody(updateProfileSchema, request);
  const user = await updateProfile(authUser.id, body);
  return reply.send({ user });
}

export async function suspendUserController(request: FastifyRequest, reply: FastifyReply) {
  requireAdmin(request, reply);
  const { id } = parseParams(idParams, request);
  const user = await suspendUser(id, true);
  return reply.send({ user });
}
