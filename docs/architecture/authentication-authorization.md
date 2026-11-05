# Authentication & authorization architecture

How **civblogs** authenticates users and enforces access on the API and web app (HttpOnly session cookies, CSRF, Postgres sessions).

> **Why:** [ADR 011](../adr/011-httpOnly-session-cookies.md) (replaces Bearer-in-`localStorage` transport). Session storage in Postgres unchanged from [ADR 002](../adr/002-authentication-sessions.md).

---

## System context

```mermaid
flowchart TB
  subgraph Browser["Browser"]
    UI["Pages & components"]
    AF["apiFetch() credentials:include"]
    UI --> AF
  end

  subgraph Web["Next.js (apps/web)"]
    MW["middleware.ts<br/>CSRF, session→Authorization, /write guard"]
    BFF["BFF app/api/[...path]/route.ts<br/>Set-Cookie on login"]
    RSC["serverApiFetch + cookies()"]
    MW --> BFF
  end

  subgraph API["Fastify API"]
    AUTH["auth plugin<br/>Cookie or Bearer → currentUser"]
    ROUTES["Domain routes"]
    AUTH --> ROUTES
  end

  subgraph DB["PostgreSQL"]
    SESS[("sessions")]
    USERS[("users")]
  end

  AF --> MW
  MW --> BFF
  BFF -->|"Cookie + Authorization"| API
  RSC --> API
  AUTH --> SESS
  AUTH --> USERS
```

---

## Authentication model

| Concept | Implementation |
|--------|----------------|
| Identity | `users` row (login name, optional email, bcrypt `passwordHash`, profile, `role`) |
| Session | Opaque `sessionId` (`nanoid(48)`) in `sessions` with `expiresAt` |
| Browser proof | HttpOnly cookie `civblogs_session` (set by BFF, not readable by JS) |
| API proof | `Cookie: civblogs_session=…` and/or `Authorization: Bearer <sessionId>` |
| CSRF | Cookie `civblogs_csrf` + header `X-CSRF-Token` on mutating `/api/*` (except login/register) |
| Password hashing | bcrypt (cost 12) |
| Password in transit | HTTPS in production; plain password only inside TLS |

The API does not issue JWTs; the session id is the primary key of the `sessions` row.

---

## Join

Accounts are created with a login name, a display name, and a password. Email is optional and is not on the join form. See [Username signup](username-signup.md) and [ADR 031](../adr/031-username-signup.md).

## Email verification

The mail-code routes remain for a later step that can attach an email. The join page does not call them. The code lives in `email_verification_challenges` (HMAC-SHA256, 10-minute expiry, 5 attempts, 60-second resend cooldown, 3 sends per 15 minutes per address). The raw code is not stored.

```mermaid
sequenceDiagram
  participant U as Later email step
  participant A as API
  participant D as Postgres
  participant B as Brevo

  U->>A: POST /api/auth/email-verifications
  A->>D: upsert hashed code
  A->>B: send 6-digit code from MAIL_FROM
```

Brevo is called with `SMTP_KEY` (the `xkeysib-` API key) and `MAIL_FROM` (the verified sender). `EMAIL_OTP_SECRET` is the HMAC key and is required in production. Addresses at `example.com`, `example.org`, and `example.net` skip Brevo so automated tests do not send mail. Outside production, `GET /api/auth/email-verifications/preview?email=` returns the latest code for those tests.

Why this shape: [ADR 012](../adr/012-email-verification-otp.md).

## Login and session lifecycle

```mermaid
sequenceDiagram
  participant U as User
  participant W as Web client
  participant M as Middleware
  participant B as BFF
  participant A as API
  participant P as Postgres

  U->>W: POST login
  W->>M: /api/auth/login
  M->>B: forward (no CSRF on login)
  B->>A: POST register/login
  A->>P: INSERT session
  A-->>B: { user, sessionToken }
  B->>B: Set-Cookie HttpOnly session
  B-->>W: { user } only
  W->>W: auth store setUser

  U->>W: POST /api/articles
  W->>M: Cookie + X-CSRF-Token
  M->>M: validate CSRF + inject Authorization
  M->>B: proxy
  B->>A: Cookie + Authorization
  A->>A: requireAuth()
```

### Endpoints (`/api/auth`)

| Method | Path | Auth | Browser response |
|--------|------|------|------------------|
| POST | `/email-verifications` | None (CSRF on the BFF) | `{ expiresAt, resendAvailableAt }` |
| POST | `/register` | None | `{ user }` + `Set-Cookie` session. Body is login name, display name, and password. |
| POST | `/login` | None | `{ user }` + `Set-Cookie` session |
| GET | `/email-verifications/preview` | None | **Not registered in production.** Returns `{ code }` for local tests. |
| POST | `/logout` | Session | `204` + clear session cookie |
| GET | `/me` | Session | `{ user }` or `401` |

Upstream Fastify still returns `sessionToken` in JSON; the BFF strips it from responses to the browser after setting the cookie.

---

## API request pipeline

```mermaid
flowchart LR
  REQ["Incoming request"]
  HDR["getSessionIdFromRequest()<br/>Bearer or Cookie"]
  HOOK["auth plugin preHandler"]
  LOOKUP["getUserBySessionId()"]
  CUR["request.currentUser"]
  HND["Route controller"]

  REQ --> HDR --> HOOK --> LOOKUP --> CUR --> HND
```

**Fastify:** Auth plugin uses [`fastify-plugin`](https://github.com/fastify/fastify-plugin) so `preHandler` runs on all domain routes.

### Key files

| Layer | File |
|-------|------|
| Cookie names / parse | `packages/shared/src/auth-cookies.ts` |
| Session resolution | `apps/api/src/domains/auth/auth-token.ts` |
| Session hook + guards | `apps/api/src/domains/auth/auth.plugin.ts` |
| Session CRUD | `apps/api/src/domains/auth/services/auth.service.ts` |
| CSRF + session inject + route guard | `apps/web/src/middleware.ts` |
| Cookie Set/Clear on auth | `apps/web/src/app/api/[...path]/route.ts`, `session-cookie.ts` |
| Client fetch | `apps/web/src/lib/api.ts`, `csrf-client.ts` |
| RSC fetch | `apps/web/src/lib/server-api.ts` |
| Security headers | `apps/web/next.config.ts` |

---

## Authorization (who can do what)

Authentication answers **who**; authorization answers **what** they may do.

| Area | Public read | Signed-in | Admin |
|------|-------------|-----------|-------|
| Auth register/login | Yes | — | — |
| Auth `/me`, logout | — | Yes | — |
| Articles list/get published | Yes | — | — |
| Articles create/update/delete | — | Yes | Where implemented |
| Engagement, comments, media signature | — | Yes | — |
| Moderation | — | Create report | Resolve |

Draft articles: **author** only (404 to others). Published: public.

### Web app behavior

- **Middleware** redirects unsigned visits to `/write`, `/bookmarks`, and `/feedback` to `/login?next=…`. Those links set `prefetch={false}` so the app does not save that redirect before sign-in and reuse it after. If the sign-in page loads while the session cookie is still valid, it continues to `next`.
- Nav state: Zustand + `syncAuthFromSession()` → `GET /api/auth/me`.
- Mutations require valid session **and** CSRF header (except login/register).
- `401` clears client auth store; BFF clears session cookie when upstream returns `401`.

---

## Troubleshooting

1. **403 Invalid origin** on logout/save (Render) — Middleware compares `Origin` to the **public** site URL using `x-forwarded-host` / `x-forwarded-proto`. Optional override: `WEB_PUBLIC_ORIGIN=https://your-web.onrender.com` on the web service.
2. **403 Invalid CSRF** — Reload the page so middleware sets `civblogs_csrf`, then retry. Mutations must use `apiFetch` (adds `X-CSRF-Token`).
3. **401 after sign-in** — Check BFF `API_URL` and API health; confirm `Set-Cookie` on login in Network tab (Application → Cookies → `civblogs_session`, HttpOnly).
4. **401 on save** — Session expired or revoked; sign in again.
5. **API `currentUser` always null** — Auth plugin must use `fastify-plugin`; restart API after auth changes.
6. **Verification email never arrives** — The reader sees “We could not send the email. Please try again in a few minutes.” The API log records the mail-provider status. A 401 that mentions an unrecognised IP means the server address is not allowed: in Brevo open Security → Authorized IPs and allow that IP. `MAIL_FROM` must also be a verified sender. `example.com` addresses skip Brevo on purpose.

---

## Security notes

| Topic | Implementation |
|-------|----------------|
| Session in JS | **Not stored** — HttpOnly cookie only |
| CSRF | Double-submit + `SameSite=Lax` on session cookie |
| XSS | CSP in `next.config.ts`; sanitize UGC on API |
| Transport | HSTS in production via `next.config.ts` |
| Direct API + stolen cookie | Still replayable until expiry — prefer HTTPS, short TTL, future session revocation UI |

### Implementation status

- [x] HttpOnly session cookie via BFF
- [x] API accepts cookie or Bearer
- [x] Middleware CSRF + Authorization inject + protected routes
- [x] CSP + HSTS (prod)
- [x] `serverApiFetch` for RSC
- [x] Join with a login name; mail-code routes kept and unused by the form
- [x] Brevo sender using `SMTP_KEY` and `MAIL_FROM`
- [x] Codes stored as HMAC; resend cooldown and attempt cap
- [x] Signed-in account deletion from the profile
- [ ] MFA / sign-out-all-devices
- [ ] Tighter CSP (`unsafe-eval` removal if Next allows)

---

## Related docs

- [ADR 031 — Join with a login name](../adr/031-username-signup.md)
- [Username signup](username-signup.md)
- [ADR 012 — Email verification OTP](../adr/012-email-verification-otp.md)
- [ADR 020 — Delete account](../adr/020-delete-account.md)
- [ADR 011 — HttpOnly session cookies](../adr/011-httpOnly-session-cookies.md)
- [ADR 002 — Authentication & sessions](../adr/002-authentication-sessions.md)
- [ADR 006 — Postgres / Prisma](../adr/006-postgres-prisma-core-data.md)
