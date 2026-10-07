import type { FastifyReply, FastifyRequest } from "fastify";
import { createReportSchema } from "@civblogs/shared";
import { z } from "zod";
import { parseBody, parseParams } from "../../../shared/validation/parse.js";
import { requireAuth, requireAdmin } from "../../auth/auth.plugin.js";
import {
  createReport,
  listOpenReports,
  resolveReport,
} from "../services/moderation.service.js";

const resolveParams = z.object({ id: z.string().min(1) });
const resolveBody = z.object({
  status: z.enum(["resolved", "dismissed"]),
});

export async function createReportController(request: FastifyRequest, reply: FastifyReply) {
  const user = requireAuth(request, reply);
  const body = parseBody(createReportSchema, request);
  const report = await createReport(user.id, body);
  return reply.status(201).send({ report });
}

export async function listReportsController(request: FastifyRequest, reply: FastifyReply) {
  requireAdmin(request, reply);
  const reports = await listOpenReports();
  return reply.send({ reports });
}

export async function resolveReportController(request: FastifyRequest, reply: FastifyReply) {
  requireAdmin(request, reply);
  const { id } = parseParams(resolveParams, request);
  const body = parseBody(resolveBody, request);
  const report = await resolveReport(id, body.status);
  return reply.send({ report });
}
