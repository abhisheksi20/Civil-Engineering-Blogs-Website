export class AppError extends Error {
  constructor(
    public readonly statusCode: number,
    message: string,
    public readonly code?: string,
    public readonly details?: unknown,
  ) {
    super(message);
    this.name = "AppError";
  }
}

export function isAppError(error: unknown): error is AppError {
  return error instanceof AppError;
}

/** A failure only the operator can fix. `message` is safe to show. `logDetail` stays on the server. */
export class ServiceError extends AppError {
  constructor(
    statusCode: number,
    message: string,
    code: string,
    public readonly logDetail: string,
  ) {
    super(statusCode, message, code);
    this.name = "ServiceError";
  }
}

export function isServiceError(error: unknown): error is ServiceError {
  return error instanceof ServiceError;
}

export class EmailDeliveryError extends ServiceError {
  static unavailable(logDetail: string): EmailDeliveryError {
    return new EmailDeliveryError(
      503,
      "We could not send the email. Please try again in a few minutes.",
      "EMAIL_UNAVAILABLE",
      logDetail,
    );
  }
}

export class MediaUnavailableError extends ServiceError {
  static unavailable(logDetail: string): MediaUnavailableError {
    return new MediaUnavailableError(
      503,
      "Pictures cannot be added right now.",
      "MEDIA_UNAVAILABLE",
      logDetail,
    );
  }
}
