# Media uploads (Cloudinary)

Image flow, abuse controls, and validation. See [ADR 003](../adr/003-media-cloudinary.md).

---

## Upload flow

1. Authenticated client → `GET /api/media/signature`
2. Client POSTs file to Cloudinary (signed); max **100 KB** enforced in the web client
3. Article save stores TipTap JSON with `https://res.cloudinary.com/{cloudName}/image/upload/...` URLs

---

## Abuse controls (implemented)

### Upload signature rate limits (`/api/media/signature`)

Per user id (fallback: IP), `preHandler` (after auth):

| Window | Max requests |
|--------|----------------|
| 1 minute | 10 |
| 1 hour | 40 |

Response **429** when exceeded.

### Image URL allowlist (article create/update)

When `CLOUDINARY_CLOUD_NAME` is set on the API:

- Every TipTap `image` `src` must match `https://res.cloudinary.com/{cloudName}/image/upload/...`
- Optional `coverImage.url` must match the same rule
- Otherwise **400** `INVALID_IMAGE_URL`

If Cloudinary is not configured, allowlist is skipped (uploads already disabled). The signature request then returns **503** `MEDIA_UNAVAILABLE` with “Pictures cannot be added right now.” The missing credentials are logged on the API and are not sent to the browser. A rejected upload from the picture host is shown as “The picture could not be added. Try again.”

### Client IP for rate limits (future)

Upload signature rate limits use `request.currentUser.id` when the user is authenticated (primary key for `/api/media/signature`). The fallback is **`request.ip`**.

**Today:** The API does not set Fastify **`trustProxy`**. Behind Render or another reverse proxy, `request.ip` may reflect the load balancer, not the browser, so IP-based keys are unreliable for shared limiting.

**Later (when stricter IP restrictions are needed):**

1. Enable trust proxy on the Fastify instance when deployed behind a known proxy (e.g. `trustProxy: true` or env-driven).
2. Confirm Render/proxy forwards `X-Forwarded-For` / `X-Real-IP` as documented by the host.
3. Optionally tighten rate-limit `keyGenerator` (e.g. require auth for upload signature and drop IP fallback, or use a dedicated key combining `userId` + trusted client IP).
4. Document the chosen behavior in [deployment-render.md](../deployment-render.md).

Until then, per-user limits for signed-in upload signature calls remain the effective control.

---

## Implementation status

- [x] Client 100 KB cap
- [x] Signature rate limits
- [x] Cloudinary URL validation on article save
- [ ] Max images per article (not planned)
- [ ] Cloudinary upload preset max size (dashboard)
- [ ] Trusted proxy + reliable client IP for rate limits (see [Client IP for rate limits (future)](#client-ip-for-rate-limits-future))
