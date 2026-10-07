# ADR 001 — Monorepo

## Context

We are building a full-stack civil engineering blogging platform with a Fastify API, Next.js web app, and shared Zod schemas/types.

## Problem

How should the codebase be organized so API and web stay consistent without duplicated contracts?

## Options

1. Monorepo with `apps/*` and `packages/*`
2. Separate repositories for API and web

## Decision

Use a **pnpm monorepo**:

```text
apps/api
apps/web
packages/shared
```

Internal package scope: `@civblogs/*`.

## Trade-offs

- Shared Zod schemas and types in one PR
- Slightly more workspace tooling

## Consequences

- Root scripts orchestrate `api` and `web`
- Docker builds are context-aware of the monorepo root
- OAuth (later) may live as `apps/oauth` or a separate deployable without splitting the monorepo prematurely
