import {
  createFeedbackSchema,
  FEEDBACK_INBOX,
  FEEDBACK_KIND_LABELS,
  FEEDBACK_PAGE_LABELS,
} from "@civblogs/shared";
import type { FastifyReply, FastifyRequest } from "fastify";
import { parseBody } from "../../../shared/validation/parse.js";
import { requireAuth } from "../../auth/auth.plugin.js";
import { sendFeedbackEmail } from "../../auth/email-delivery.js";

export async function createFeedbackController(request: FastifyRequest, reply: FastifyReply) {
  const user = requireAuth(request, reply);
  const body = parseBody(createFeedbackSchema, request);
  await sendFeedbackEmail({
    to: FEEDBACK_INBOX,
    replyTo: user.email,
    replyName: user.displayName,
    kindLabel: FEEDBACK_KIND_LABELS[body.kind],
    pageLabel: FEEDBACK_PAGE_LABELS[body.page],
    message: body.message,
  });
  return reply.status(204).send();
}
