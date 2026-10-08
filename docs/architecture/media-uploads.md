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

If Cloudinary is not configured, allowlist is skipped (uploads already disabled).

---

## Implementation status

- [x] Client 100 KB cap
- [x] Signature rate limits
- [x] Cloudinary URL validation on article save
- [ ] Max images per article (not planned)
- [ ] Cloudinary upload preset max size (dashboard)
