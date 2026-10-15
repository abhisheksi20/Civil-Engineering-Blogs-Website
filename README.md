# Civil Engineering Blogs Website

A Medium-inspired publishing platform for civil engineering — write articles, discover peers’ work, and build professional knowledge. UI/UX is custom (not a Medium clone).

**Internal codename:** `civblogs`

## Documentation

- [Project scope](docs/SCOPE.md)
- [MVP requirements](docs/MVP_REQUIREMENTS.md)
- [Product roadmap](docs/PRODUCT_ROADMAP.md)
- [Testing](docs/testing.md)
- [Auth architecture](docs/architecture/authentication-authorization.md)
- [ADRs](docs/adr/)
- [AI development rules](agent/AI_DEVELOPMENT_RULES.md)

## Stack

| Area | Technology |
|------|------------|
| Frontend | Next.js 15, React, TypeScript, Zustand, Zod, TipTap, Tailwind, Lucide, Motion, Sonner |
| Backend | Fastify 5, TypeScript, Zod |
| Database | PostgreSQL, Prisma |
| Shared | `@civblogs/shared` (Zod schemas) |
| Media | Cloudinary (optional; image uploads in editor) |
| Deploy | Render (Web Services + Postgres) — [Render guide](docs/deployment-render.md), [ADR 005](docs/adr/005-deployment-render-docker.md) |

## Monorepo layout

```
apps/api          Fastify REST API
apps/web          Next.js app (BFF proxy at /api/*)
packages/shared   Shared types and validation
```

## Develop locally

**Requirements:** Node 20+, pnpm 9+, PostgreSQL

```bash
pnpm install
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env
# Set DATABASE_URL in apps/api/.env, then:
pnpm --filter @civblogs/api db:migrate:deploy
pnpm dev
```

- Web: http://localhost:3000  
- API: http://localhost:4000  
- Health: http://localhost:4000/health  

Auth: HttpOnly session cookie `civblogs_session` (set by Next BFF on login); browser calls same-origin `/api/*` with `credentials: include` (Next proxies to the API). See `docs/architecture/authentication-authorization.md`.

## Scripts (root)

| Command | Purpose |
|---------|---------|
| `pnpm dev` | Shared build + API + web in dev |
| `pnpm build` | Production build (shared, api, web) |
| `pnpm test` | Unit tests (shared, api, web) |
| `pnpm typecheck` | Typecheck all packages |

API-only DB commands: `pnpm --filter @civblogs/api db:migrate:deploy`

## Environment

See `apps/api/.env.example` and `apps/web/.env.example`. Required for API: `DATABASE_URL`, `WEB_ORIGIN`, `API_ORIGIN`. Cloudinary vars needed for image upload in the editor.
