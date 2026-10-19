# ADR 026: Service errors stay off the page

**Status:** Accepted

## Context

Mail and picture failures were returned with the same text the operator needs: the mail provider’s name, an IP allow-list, or missing image-host credentials. The browser shows `error.message` from the API, so readers saw setup instructions.

## Decision

A service failure uses `ServiceError` (`EmailDeliveryError`, `MediaUnavailableError`). The HTTP body carries a short sentence and a stable code. The provider reason is `logDetail` and is written to the server log only.

Reader mistakes (wrong password, wrong code, a picture that is too large) stay on `AppError` and keep a specific sentence.

## Consequences

- A blocked sender IP and a missing mail setting look the same on the page: “We could not send the email. Please try again in a few minutes.”
- A missing image host says “Pictures cannot be added right now.”
- Operators read the API log for the provider status.

See [service errors](../architecture/service-errors.md).
