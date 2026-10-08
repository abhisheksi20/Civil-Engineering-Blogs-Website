import type { FastifyPluginAsync, FastifyRequest } from "fastify";
import rateLimit from "@fastify/rate-limit";
import { getUploadSignatureController } from "../controllers/media.controller.js";

function uploadRateLimitKey(request: FastifyRequest) {
  return request.currentUser?.id ?? request.ip;
}

const uploadRateLimitResponse = {
  statusCode: 429,
  error: "Too Many Requests",
  message: "Too many image upload requests. Please wait and try again.",
};

export const mediaRoutes: FastifyPluginAsync = async (app) => {
  await app.register(rateLimit, {
    hook: "preHandler",
    max: 10,
    timeWindow: "1 minute",
    keyGenerator: uploadRateLimitKey,
    errorResponseBuilder: () => uploadRateLimitResponse,
  });

  await app.register(rateLimit, {
    hook: "preHandler",
    max: 40,
    timeWindow: "1 hour",
    nameSpace: "media-upload-hour",
    keyGenerator: uploadRateLimitKey,
    errorResponseBuilder: () => uploadRateLimitResponse,
  });

  app.get("/signature", getUploadSignatureController);
};
