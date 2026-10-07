import type { FastifyRequest } from "fastify";
import type { ZodTypeAny, z } from "zod";

export function parseBody<T extends ZodTypeAny>(
  schema: T,
  request: FastifyRequest,
): z.infer<T> {
  return schema.parse(request.body);
}

export function parseQuery<T extends ZodTypeAny>(
  schema: T,
  request: FastifyRequest,
): z.infer<T> {
  return schema.parse(request.query);
}

export function parseParams<T extends ZodTypeAny>(
  schema: T,
  request: FastifyRequest,
): z.infer<T> {
  return schema.parse(request.params);
}
