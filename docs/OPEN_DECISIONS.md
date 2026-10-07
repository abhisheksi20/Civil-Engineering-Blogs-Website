# Open Architectural Decisions

Per `agent/AI_DEVELOPMENT_RULES.md`: **Ask → Reason → Decide → Implement**.

Status: **Resolved** (2026-10-03). ADRs live under `docs/adr/`.

---

## D1 — Repository layout

**Decision:** Monorepo (`apps/web`, `apps/api`, `packages/shared`)

**ADR:** [001-monorepo.md](adr/001-monorepo.md)

---

## D2 — Authentication method

**Decision:** Email + password for MVP. OAuth later as a **separate service**, with a User identity extension point.

**ADR:** [002-authentication-sessions.md](adr/002-authentication-sessions.md)

---

## D3 — Session strategy

**Decision:** HTTP-only cookie sessions (opaque session id stored in MongoDB).

**ADR:** [002-authentication-sessions.md](adr/002-authentication-sessions.md)

---

## D4 — Media / image storage

**Decision:** Cloudinary free tier via a `MediaStorage` port/adapter.

**ADR:** [003-media-cloudinary.md](adr/003-media-cloudinary.md)

---

## D5 — Rich text editor & content model

**Decision:** TipTap / ProseMirror JSON stored in MongoDB; sanitize on render.

**ADR:** [004-editor-tiptap-json.md](adr/004-editor-tiptap-json.md)

---

## D6 — Monetization in product vision

**Decision:** Free content for MVP and near-term. Membership plans in a later phase. No paywall schema in MVP.

---

## D7 — Publications in MVP?

**Decision:** No — Phase 2.

---

## D8 — Product name / brand

**Decision:** Deferred. Internal codename **`civblogs`** for packages and Docker until a public name is chosen.

---

## D9 — Deployment target

**Decision:** Dockerized services on **Render**; **MongoDB Atlas** (free M0) for the database.

**ADR:** [005-deployment-render-docker.md](adr/005-deployment-render-docker.md)
