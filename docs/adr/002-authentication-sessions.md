# ADR 002 — Authentication & Sessions

## Status

**Partially superseded.** Sessions and passwords match this ADR’s intent, but transport changed:

- **Current:** Opaque session id as **Bearer token** (`Authorization` header); web stores token in `localStorage`; sessions in **PostgreSQL** (not MongoDB).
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
- **Sessions:** Same opaque `sessionId`, returned at login/register as `sessionToken`; client sends `Authorization: Bearer <sessionId>`
- **Store:** PostgreSQL `sessions` table via Prisma
- **Passwords:** bcrypt (unchanged)
- **Why Bearer:** Simpler cross-origin dev and BFF proxy; no cookie/CORS credential edge cases on split ports

## Consequences

- Mutating routes require valid Bearer session (auth plugin on all routes)
- CORS still uses `WEB_ORIGIN` for any direct API browser access
- OAuth remains future work; `User` remains canonical identity
