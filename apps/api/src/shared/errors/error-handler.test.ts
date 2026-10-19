import type { FastifyReply, FastifyRequest } from "fastify";
import { describe, expect, it, vi } from "vitest";
import { EmailDeliveryError } from "./app-error.js";
import { errorHandler } from "./error-handler.js";

function captureReply() {
  const sent: { status?: number; body?: unknown } = {};
  const reply = {
    status(code: number) {
      sent.status = code;
      return reply;
    },
    send(body: unknown) {
      sent.body = body;
      return reply;
    },
  };
  return { sent, reply: reply as unknown as FastifyReply };
}

describe("errorHandler service errors", () => {
  it("sends a plain sentence and keeps the provider reason out of the response", () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    const { sent, reply } = captureReply();
    const error = EmailDeliveryError.unavailable(
      "Mail provider rejected the sender IP (HTTP 401)",
    );

    errorHandler(error, {} as FastifyRequest, reply);

    expect(sent.status).toBe(503);
    expect(sent.body).toEqual({
      error: {
        code: "EMAIL_UNAVAILABLE",
        message: "We could not send the email. Please try again in a few minutes.",
        details: undefined,
      },
    });
    expect(JSON.stringify(sent.body)).not.toContain("Brevo");
    expect(JSON.stringify(sent.body)).not.toContain("sender IP");
    expect(errorSpy).toHaveBeenCalledWith(
      "EMAIL_UNAVAILABLE",
      "Mail provider rejected the sender IP (HTTP 401)",
    );
    errorSpy.mockRestore();
  });
});
