# ADR 002 — Authentication & Sessions

## Status

**Partially superseded.** Sessions and passwords match this ADR’s intent; browser transport is now HttpOnly cookies ([ADR 011](./011-httpOnly-session-cookies.md)).

- **Current:** Opaque session id in **HttpOnly cookie** (web) and/or **Bearer** (tests, server); sessions in **PostgreSQL** (not MongoDB).
- **Canonical doc:** [Authentication & authorization](../architecture/authentication-authorization.md)

The sections below record the **original** cookie + Mongo decision for history.

---

## Context

Users must sign up, sign in, and stay authenticated across the Next.js web app and Fastify API.

## Problem

Choose an auth method and session strategy that is secure for browsers and leaves room for a future OAuth service.

## Options

1. Email/password + JWT in Authorization header
2. Email/password + HTTP-only cookie sessions
3. OAuth-only from day one

## Original decision (historical)

- **MVP:** Email + password
- **Sessions:** Opaque session id in an **HTTP-only, Secure, SameSite=Lax** cookie
- **Store:** MongoDB `sessions` collection
- **Passwords:** bcrypt hashes only

## Current implementation (2025+)

- **MVP:** Email + password (unchanged)
- **Sessions:** Same opaque `sessionId`; BFF sets HttpOnly cookie; API accepts cookie or Bearer — see [ADR 011](./011-httpOnly-session-cookies.md)
- **Store:** PostgreSQL `sessions` table via Prisma
- **Passwords:** bcrypt (unchanged)

## Consequences

- Mutating routes require valid Bearer session (auth plugin on all routes)
- CORS still uses `WEB_ORIGIN` for any direct API browser access
- OAuth remains future work; `User` remains canonical identity
