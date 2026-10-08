import type { FastifyReply, FastifyRequest } from "fastify";
import { readingHistoryQuerySchema } from "@civblogs/shared";
import { parseQuery } from "../../../shared/validation/parse.js";
import { requireAuth } from "../../auth/auth.plugin.js";
import { listReadingHistory } from "../services/reading-history.service.js";

export async function listReadingHistoryController(
  request: FastifyRequest,
  reply: FastifyReply,
) {
  const user = requireAuth(request, reply);
  const query = parseQuery(readingHistoryQuerySchema, request);
  const result = await listReadingHistory(user.id, {
    limit: query.limit,
    cursor: query.cursor,
  });
  return reply.send(result);
}
