# ADR 003 — Media Storage (Cloudinary)

## Context

Articles and profiles need image uploads (covers, inline images, avatars) on a free tier initially.

## Problem

Pick a free image host that works in production on Render without running our own object storage yet.

## Options

1. Local disk
2. S3-compatible (R2/MinIO/S3)
3. Cloudinary free tier

## Decision

Use **Cloudinary free tier** behind a `MediaStorage` port:

- Adapter: Cloudinary signed uploads
- Persist only `publicId`, `url`, `width`, `height` metadata on documents
- Swap adapter later without rewriting article/user domains

## Trade-offs

- Fast CDN + transforms on free tier
- Vendor coupling contained by the port
- Free-tier quotas apply (monitor usage)

## Consequences

- Env: `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`
- Media domain owns signing/upload helpers; articles/users consume the port
- Abuse controls: [media-uploads.md](../architecture/media-uploads.md) — signature rate limits + Cloudinary URL allowlist on article save
