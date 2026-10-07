import type { FastifyReply, FastifyRequest } from "fastify";
import { requireAuth } from "../../auth/auth.plugin.js";
import { mediaStorage } from "../adapters/cloudinary.adapter.js";

export async function getUploadSignatureController(
  request: FastifyRequest,
  reply: FastifyReply,
) {
  requireAuth(request, reply);
  const params = mediaStorage.createSignedUploadParams();
  return reply.send({ upload: params });
}
