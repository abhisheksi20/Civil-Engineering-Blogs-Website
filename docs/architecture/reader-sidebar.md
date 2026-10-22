# Reader sidebar & topic navigation

Unified left navigation on the web app: civil engineering **topics** (domains) for all visitors, plus **following** for signed-in readers.

---

## Layout

- `AppShell` wraps all pages in `apps/web/src/app/layout.tsx`.
- Desktop (`lg+`): fixed-width sidebar (`w-56`) stays on screen while the story list scrolls.
- Mobile: the sidebar is the menu drawer. The story list scrolls with the page.

Active states use dark chips with explicit white text on hover (see UI contrast rule).

---

## Topics (domains)

- Links from `@civblogs/shared` (`CIVIL_DOMAINS`, `CIVIL_DOMAIN_LABELS`).
- **All stories** → `/`
- **Domain** → `/?domain={key}` (same feed API as before).
- Active domain derived from `useSearchParams()` on `/` only.

---

## Following (auth)

> **Why the page size:** [ADR 030](../adr/030-following-list-pages.md)

- **Endpoint:** `GET /api/users/me/follows?page=1&limit=8`
- Response: `{ users: [{ id, displayName, slug, headline?, avatar? }], meta: { page, limit, total, totalPages } }`
- Ordered by follow `created_at` desc. Suspended people are omitted before the page is counted.
- The sidebar loads the first 8 names when the session is ready. **Show more** asks for the next page and adds those names. The button stays hidden when every name is already shown.
- An empty list tells the reader to follow someone from a story.

---

## Implementation status

- [x] `AppShell` + `AppSidebar`
- [x] Desktop sidebar stays in place while the list scrolls
- [x] Domains removed from home horizontal strip
- [x] `GET /users/me/follows`
- [x] Show more loads the next 8 names
- [ ] Following-only home feed (`/?feed=following`) — future
- [ ] Refresh sidebar after follow/unfollow without navigation — future
