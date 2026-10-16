import type { ZodError } from "zod";

/** First human-readable message from a client or API validation error. */
export function firstZodErrorMessage(error: ZodError): string {
  const first = error.errors[0];
  if (!first) return "Invalid input";
  if (first.message) return first.message;
  return "Invalid input";
}
