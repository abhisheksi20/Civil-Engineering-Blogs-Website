# Authentication & authorization architecture

This document describes how **civblogs** authenticates users and enforces access on the API and web app as implemented today (Bearer session tokens, Postgres sessions).

> Historical note: [ADR 002](../adr/002-authentication-sessions.md) originally chose HTTP-only cookies. Development moved to **Bearer tokens in `localStorage`** to avoid cross-origin cookie issues; session rows in Postgres are unchanged.

---

## System context

```mermaid
flowchart TB
  subgraph Browser["Browser (Next.js client)"]
    UI["Pages & components"]
    LS[("localStorage<br/>civblogs_session_token")]
    AF["apiFetch()"]
    UI --> AF
    AF --> LS
  end

  subgraph Web["Next.js (apps/web)"]
    BFF["Route handler<br/>app/api/[...path]/route.ts"]
  end

  subgraph API["Fastify API (apps/api)"]
    CORS["@fastify/cors"]
    AUTH["auth plugin<br/>preHandler + currentUser"]
    ROUTES["Domain routes<br/>auth, articles, users, …"]
    CORS --> AUTH --> ROUTES
  end

  subgraph DB["PostgreSQL"]
    USERS[("users")]
    SESS[("sessions")]
  end

  AF -->|"same-origin<br/>/api/* + Authorization"| BFF
  BFF -->|"proxy<br/>Authorization forwarded"| API
  AUTH --> SESS
  AUTH --> USERS
  ROUTES --> USERS
```

---

## Authentication model

| Concept | Implementation |
|--------|----------------|
| Identity | `users` row (email, bcrypt `passwordHash`, profile, `role`) |
| Session | Opaque `sessionId` (`nanoid(48)`) in `sessions` with `expiresAt` |
| Proof of session | `Authorization: Bearer <sessionId>` on each API request |
| Web storage | `localStorage` key `civblogs_session_token` |
| Password hashing | bcrypt (cost 12) at rest on the API |
| Password in transit | **HTTPS (TLS)** on production; login JSON sends the plain password inside an encrypted TLS tunnel — do not use Base64 or other client “encoding” (that is not encryption and adds no security) |

There are **no session cookies** in the current stack. The API does not issue JWTs; the bearer value is the primary key of the session row.

---

## Login and session lifecycle

```mermaid
sequenceDiagram
  participant U as User
  participant W as Web (client)
  participant B as Next BFF
  participant A as Fastify API
  participant P as Postgres

  Note over U,P: Register (same flow as login after user row exists)
  U->>W: Submit register form
  W->>B: POST /api/auth/register + JSON body
  B->>A: POST /api/auth/register
  A->>P: INSERT user, INSERT session
  A-->>W: 201 { user, sessionToken }
  W->>W: localStorage.setItem(sessionToken)
  W->>W: auth store setUser(user)

  Note over U,P: Authenticated request
  U->>W: Save article / bookmark / etc.
  W->>B: POST /api/articles + Authorization Bearer
  B->>A: Forward Authorization
  A->>A: preHandler: getUserBySessionId
  A->>P: SELECT session + user
  A->>A: request.currentUser = user
  A->>A: requireAuth() in controller
  A-->>W: 201 / 200 response

  Note over U,P: Logout
  U->>W: Sign out
  W->>B: POST /api/auth/logout + Bearer
  B->>A: DELETE session row
  W->>W: clear localStorage + auth store
```

### Endpoints (`/api/auth`)

| Method | Path | Auth | Response |
|--------|------|------|----------|
| POST | `/register` | None | `{ user, sessionToken }` |
| POST | `/login` | None | `{ user, sessionToken }` |
| POST | `/logout` | Bearer (optional) | `204` — destroys session if token present |
| GET | `/me` | Bearer | `{ user }` or `401` |

---

## API request pipeline

```mermaid
flowchart LR
  REQ["Incoming request"]
  HDR["getBearerSessionToken()<br/>Authorization header"]
  HOOK["auth plugin preHandler"]
  LOOKUP["getUserBySessionId()"]
  CUR["request.currentUser"]
  HND["Route controller"]

  REQ --> HDR --> HOOK
  HOOK --> LOOKUP --> CUR --> HND

  HND --> RA["requireAuth()"]
  HND --> RAdmin["requireAdmin()"]
  HND --> OPT["Optional: currentUser?"]

  RA -->|"null user"| E401["401 UNAUTHORIZED"]
  RAdmin -->|"role !== admin"| E403["403 FORBIDDEN"]
```

**Important (Fastify):** The auth plugin is wrapped with [`fastify-plugin`](https://github.com/fastify/fastify-plugin) so the `preHandler` runs for **all** route plugins registered on the app (`/api/articles`, `/api/engagement`, etc.). Without that wrapper, hooks stay inside an empty encapsulated plugin and `currentUser` is always `null` — every `requireAuth()` call returns **401** even with a valid Bearer token.

### Key files

| Layer | File |
|-------|------|
| Token parsing | `apps/api/src/domains/auth/auth-token.ts` |
| Session hook + guards | `apps/api/src/domains/auth/auth.plugin.ts` |
| Auth HTTP handlers | `apps/api/src/domains/auth/controllers/auth.controller.ts` |
| Session CRUD | `apps/api/src/domains/auth/services/auth.service.ts` |
| Web token + fetch | `apps/web/src/lib/session-token.ts`, `apps/web/src/lib/api.ts` |
| BFF proxy | `apps/web/src/app/api/[...path]/route.ts` |
| Client bootstrap | `apps/web/src/lib/auth-client.ts`, `apps/web/src/components/auth-provider.tsx` |

---

## Authorization (who can do what)

Authentication answers **who** is calling; authorization answers **what** they may do.

```mermaid
flowchart TB
  subgraph Guards["API guards"]
    REQ_AUTH["requireAuth()<br/>any signed-in user"]
    REQ_ADMIN["requireAdmin()<br/>user.role === 'admin'"]
    OWNER["Service-level checks<br/>authorId, article.status"]
  end

  REQ_ADMIN --> REQ_AUTH
  OWNER --> REQ_AUTH
```

### Route-level matrix (summary)

| Area | Public read | Signed-in (`requireAuth`) | Admin (`requireAdmin`) |
|------|-------------|---------------------------|-------------------------|
| Auth register/login | Yes | — | — |
| Auth `/me`, logout | — | Yes | — |
| Articles list/get published | Yes | — | — |
| Articles create/update/delete, `/mine` | — | Yes | Admin override where implemented |
| Media upload signature | — | Yes | — |
| Engagement like/bookmark/follow/comments | — | Yes | — |
| Moderation reports | — | Yes (create) | List/resolve reports |
| Users profile update | — | Yes (self) | Suspend users |

Draft articles are visible to the **author** (and admins where coded); published articles are public.

### Web app behavior

- **No global route middleware** — pages like `/write` are reachable without signing in.
- **Nav state** comes from Zustand (`auth-store`) hydrated by login/register responses and `syncAuthFromSession()` → `GET /api/auth/me`.
- **Protected actions** (save article, bookmarks, likes, image upload signature) call the API, which enforces `requireAuth`.
- On `401` with code `UNAUTHORIZED`, `apiFetch` clears the token and user in the store.

---

## Troubleshooting “Unauthorized” when saving or publishing

1. **Not signed in** — `/write` does not redirect to login. Use **Sign in**, then try again. Confirm `civblogs_session_token` exists in DevTools → Application → Local Storage.
2. **Missing or expired session** — Token present but no matching row or past `expiresAt` in `sessions`. Sign in again.
3. **Bearer not applied on the API** — Auth plugin must be registered with `fastify-plugin` (see above). Restart the API after auth changes.
4. **Wrong API origin** — BFF uses `API_URL` / `NEXT_PUBLIC_API_URL` (default `http://localhost:4000`). Mismatch sends requests to an API without your session data.
5. **Stale nav after failed `/me`** — If `/me` fails, the store clears the user; if you still see “Saved” from an old tab, refresh and sign in again.

Quick check from the browser console (while signed in):

```js
localStorage.getItem("civblogs_session_token") // should be non-null
```

Then in Network, a `POST /api/articles` should include `Authorization: Bearer …`.

---

## Security notes (dev vs production)

| Topic | Current dev-oriented choice |
|-------|-----------------------------|
| Token storage | `localStorage` — accessible to JS (XSS risk). Simpler for local/LAN dev. |
| Transport | Use HTTPS in production. |
| CORS | Browser calls same-origin BFF; direct API calls from other origins need allowed `WEB_ORIGIN`. |
| Future hardening | Consider HttpOnly cookies, refresh tokens, or a dedicated auth service (see ADR 002). |

---

## Related docs

- [ADR 002 — Authentication & sessions (original cookie decision)](../adr/002-authentication-sessions.md)
- [ADR 006 — Postgres / Prisma core data](../adr/006-postgres-prisma-core-data.md)
