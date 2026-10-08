# Reader sidebar & topic navigation

Unified left navigation on the web app: civil engineering **topics** (domains) for all visitors, plus **following** for signed-in readers.

---

## Layout

- `AppShell` wraps all pages in `apps/web/src/app/layout.tsx`.
- Desktop (`lg+`): fixed-width sidebar (`w-56`) + main column (`max-w-3xl` content).
- Mobile: sidebar stacks above main content (same links, no horizontal domain chips on home).

Active states use dark chips with explicit white text on hover (see UI contrast rule).

---

## Topics (domains)

- Links from `@civblogs/shared` (`CIVIL_DOMAINS`, `CIVIL_DOMAIN_LABELS`).
- **All stories** → `/`
- **Domain** → `/?domain={key}` (same feed API as before).
- Active domain derived from `useSearchParams()` on `/` only.

---

## Following (auth)

- **Endpoint:** `GET /api/users/me/follows` → `{ users: [{ id, displayName, slug, headline?, avatar? }] }`
- Ordered by follow `created_at` desc; suspended users omitted.
- Sidebar fetches client-side when session is loaded; empty state copy guides users to follow from articles.

---

## Implementation status

- [x] `AppShell` + `AppSidebar`
- [x] Domains removed from home horizontal strip
- [x] `GET /users/me/follows`
- [ ] Following-only home feed (`/?feed=following`) — future
- [ ] Refresh sidebar after follow/unfollow without navigation — future
