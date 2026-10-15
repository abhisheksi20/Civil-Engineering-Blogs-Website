# ADR 011 — HttpOnly session cookies & CSRF

## Status

Accepted

## Context

Sessions were returned as `sessionToken` in JSON and stored in `localStorage`, then sent as `Authorization: Bearer`. That exposed the session id to any XSS on the web origin and prevented Next.js SSR/RSC from seeing the session.

## Decision

1. **Browser session:** HttpOnly cookie `civblogs_session` set by the Next BFF on login/register; cleared on logout and on upstream `401`.
2. **API:** Resolve session from **cookie or Bearer** (`getSessionIdFromRequest`) so integration tests and server fetches keep working.
3. **Next middleware:** Inject `Authorization` from the session cookie for `/api/*`; enforce **CSRF** (double-submit cookie `civblogs_csrf` + `X-CSRF-Token`) on mutating BFF routes except login/register; redirect unauthenticated users from `/write` and `/bookmarks`.
4. **Headers:** CSP and HSTS (production) via `next.config.ts`.
5. **Client:** `apiFetch` uses `credentials: "include"`; no `localStorage` session.

## Consequences

- XSS cannot read the session id from JavaScript; CSRF mitigated for cookie-backed mutations.
- RSC can use `serverApiFetch` + `cookies()` for authenticated server loads.
- Login/register responses to the browser omit `sessionToken` in JSON (BFF strips it after setting the cookie).

## References

- [Authentication & authorization](../architecture/authentication-authorization.md)
- [ADR 002](./002-authentication-sessions.md) (superseded transport section)
