import type { FastifyReply, FastifyRequest } from "fastify";
import {
  createProductUpdateSchema,
  updateProductUpdateSchema,
} from "@civblogs/shared";
import { z } from "zod";
import { parseBody, parseParams } from "../../../shared/validation/parse.js";
import { requireAdmin, requireAuth } from "../../auth/auth.plugin.js";
import {
  acknowledgeProductUpdates,
  createProductUpdate,
  listProductUpdates,
  updateProductUpdate,
} from "../services/product-updates.service.js";

const idParams = z.object({ productUpdateId: z.string().min(1) });

export async function listProductUpdatesController(
  request: FastifyRequest,
  reply: FastifyReply,
) {
  const viewerId = request.currentUser?.id;
  const result = await listProductUpdates(viewerId);
  return reply.send(result);
}

export async function acknowledgeProductUpdatesController(
  request: FastifyRequest,
  reply: FastifyReply,
) {
  const user = requireAuth(request, reply);
  const result = await acknowledgeProductUpdates(user.id);
  return reply.send(result);
}

export async function createProductUpdateController(
  request: FastifyRequest,
  reply: FastifyReply,
) {
  requireAdmin(request, reply);
  const body = parseBody(createProductUpdateSchema, request);
  const update = await createProductUpdate(body);
  return reply.status(201).header("Location", `/api/product-updates/${update.id}`).send({ update });
}

export async function updateProductUpdateController(
  request: FastifyRequest,
  reply: FastifyReply,
) {
  requireAdmin(request, reply);
  const { productUpdateId } = parseParams(idParams, request);
  const body = parseBody(updateProductUpdateSchema, request);
  const update = await updateProductUpdate(productUpdateId, body);
  return reply.send({ update });
}
