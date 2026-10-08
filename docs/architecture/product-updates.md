# Product updates (What’s new)

Database-backed release notes shown in the header popover.

> [ADR 009](../adr/009-product-updates-whats-new.md)

---

## Data model

| Table / column | Purpose |
|----------------|---------|
| `product_updates` | Announcements (title, summary, body, released_at, is_published, sort_order) |
| `users.product_updates_seen_at` | Last time user opened What’s new (unread watermark) |

---

## API

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/api/product-updates` | Optional | `{ updates[], unreadCount }` — `unreadCount` > 0 only when signed in |
| PATCH | `/api/users/me/product-updates/ack` | User | Sets `product_updates_seen_at` to now |
| POST | `/api/product-updates` | Admin | Create update → `201` + `Location` |
| PATCH | `/api/product-updates/{productUpdateId}` | Admin | Partial update |

List order: `released_at` desc, then `sort_order` desc. Max 30 rows.

---

## Web

- Component: `WhatsNewPopover` in site header (all pages).
- Badge when `unreadCount > 0` (signed-in).
- Opening popover acks updates for logged-in users.

---

## Adding a new announcement (admin)

```http
POST /api/product-updates
Authorization: Bearer …
{
  "title": "Short headline",
  "summary": "One or two sentences for the list.",
  "body": "Optional longer detail.",
  "releasedAt": "2026-10-08T12:00:00.000Z",
  "isPublished": true,
  "sortOrder": 0
}
```

Or insert via SQL/migration for bundled releases.

---

## Implementation status

- [x] Schema + seed migration
- [x] List + ack + admin create/update API
- [x] Header popover UI
- [ ] Admin UI for CRUD (future)
- [ ] Rich text / links in body (future)
