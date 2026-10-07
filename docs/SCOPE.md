# Project Scope — Civil Engineering Blogs Website

## Vision

A Medium-inspired **publishing and reading platform for civil engineering**, where professionals, students, and practitioners can publish articles and discover others’ work — with a **custom UI/UX** designed for this audience, not a Medium visual clone.

## Product One-Liner

> Write, publish, discover, and discuss civil engineering knowledge in one place.

## In Scope

- User accounts and public author profiles
- Article authoring (drafts + publish)
- Article reading and discovery (feed, search, topics)
- Civil-engineering domain categorization
- Social engagement (likes/reactions, comments, follows, bookmarks)
- Basic writer analytics (views)
- Basic moderation (report + admin actions)
- Web app (responsive desktop + mobile browser)

## Out of Scope (v1)

- Native mobile apps
- Medium-style membership paywalls / writer payouts (deferred to a later phase)
- Custom domains for publications
- Audio listening / TTS product features
- Full editorial “Boost” / staff curation system
- Advertising network

## Non-Goals

- Copying Medium’s visual design or information architecture
- Building every Medium feature before validating core publishing + reading
- Premature microservices or complex infrastructure

## Target Users

| Persona | Needs |
|---|---|
| Practicing engineer | Share site experience, design notes, lessons learned |
| Student | Learn from tutorials and case studies |
| Researcher / academic | Publish explainers and findings summaries |
| Contractor / PM | Practical construction and delivery insights |
| Reader-only visitor | Browse and learn without publishing |

## Success Criteria (MVP)

1. A user can create an account and publish an article with images and tags.
2. Another user can discover that article via feed/search/topic and read it.
3. Readers can like, comment, bookmark, and follow authors.
4. Authors can see basic view counts on their articles.
5. Content is organized by civil engineering domains.

## Technology Constraints (locked)

From `agent/AI_DEVELOPMENT_RULES.md`:

| Layer | Stack |
|---|---|
| Backend | Fastify + TypeScript + Zod |
| Database | MongoDB + Mongoose |
| Frontend | Next.js + TypeScript + Zod + Zustand |
| UI | shadcn/ui + Radix UI + Lucide |

## Documentation Set

| File | Purpose |
|---|---|
| `docs/MEDIUM_FEATURE_ANALYSIS.md` | Medium capability inventory + our priority mapping |
| `docs/MVP_REQUIREMENTS.md` | Concrete MVP feature requirements |
| `docs/PRODUCT_ROADMAP.md` | Phased delivery plan |
| `docs/OPEN_DECISIONS.md` | Architectural decisions awaiting confirmation |
| `docs/adr/` | Architecture Decision Records (as decisions are made) |

## Working Method

1. Agree MVP and open decisions
2. Record ADRs for chosen architecture
3. Implement incrementally by phase
4. Update scope docs when requirements change (“make changes as we move”)

## Status

**Phase:** Phase 0 foundations + MVP implementation  
**Codebase:** Monorepo scaffold (`civblogs`)  
**Decisions:** Locked in `docs/OPEN_DECISIONS.md` and `docs/adr/`
