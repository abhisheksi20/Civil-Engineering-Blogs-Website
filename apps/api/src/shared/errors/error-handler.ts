import type { FastifyError, FastifyReply, FastifyRequest } from "fastify";
import { ZodError } from "zod";
import { env } from "../../config/env.js";
import { isAppError } from "./app-error.js";

export function errorHandler(
  error: FastifyError | Error,
  _request: FastifyRequest,
  reply: FastifyReply,
) {
  if (error instanceof ZodError) {
    return reply.status(400).send({
      error: {
        code: "VALIDATION_ERROR",
        message: "Request validation failed",
        details: env.NODE_ENV === "production" ? undefined : error.flatten(),
      },
    });
  }

  if (isAppError(error)) {
    return reply.status(error.statusCode).send({
      error: {
        code: error.code ?? "APP_ERROR",
        message: error.message,
        details: env.NODE_ENV === "production" ? undefined : error.details,
      },
    });
  }

  const statusCode =
    "statusCode" in error && typeof error.statusCode === "number"
      ? error.statusCode
      : 500;

  if (statusCode >= 500) {
    console.error(error);
  }

  return reply.status(statusCode).send({
    error: {
      code: "INTERNAL_ERROR",
      message: statusCode >= 500 ? "Internal server error" : error.message,
    },
  });
}
