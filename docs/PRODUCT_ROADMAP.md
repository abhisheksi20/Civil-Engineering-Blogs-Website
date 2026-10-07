# Product Roadmap

Phased delivery. Scope can change as we learn; update this file when priorities shift.

Stack reminder: **Next.js** frontend · **Fastify** API · **MongoDB/Mongoose** · **Zod** · **Zustand** · **shadcn/ui**.

---

## Phase 0 — Foundations (current → next)

**Goal:** Project scaffolding and agreed architecture.

- [x] Medium feature analysis
- [x] Project scope + MVP docs
- [x] Resolve open decisions (`docs/OPEN_DECISIONS.md`)
- [x] Write ADRs for auth, repo layout, media storage
- [x] Scaffold backend + frontend + shared types
- [x] Env config, health checks, Docker + Render blueprint

**Exit:** Runnable apps with documented architecture.

---

## Phase 1 — MVP Core Publishing Loop

**Goal:** People can list articles and read others’ articles.

Domains (aligned with rules):

- Identity / Auth
- Profiles
- Articles (write + read)
- Taxonomy (domains, tags, content types)
- Engagement (likes, comments, bookmarks, follows)
- Analytics (views)
- Moderation (report + admin)

**Exit:** MVP acceptance checklist in `docs/MVP_REQUIREMENTS.md` is green.

---

## Phase 2 — Community Depth

**Goal:** Stronger retention and professional discovery.

- Email notifications (new follower stories, comments)
- In-app notifications
- Highlights
- Reading history
- Publications (create, submit, editorial accept/reject)
- Writer stats (reads, referrers, follower growth)
- Draft share links, unlisted posts, pin on profile
- Standards / codes tags (IS, ACI, Eurocode, …)
- Difficulty / audience level
- Better embeds and TOC for long technical posts

**Exit:** Followed writers + publications feel like a living community.

---

## Phase 3 — Curation & Growth

**Goal:** Better discovery quality at scale.

- Personalized “For You” ranking (simple → smarter)
- Email digest
- Trending / featured / editorial boosts
- Public reading lists
- Diagram-focused media tools
- Optional project/location metadata

**Exit:** Discovery quality is clearly better than “latest only.”

---

## Phase 4 — Monetization & Trust (optional)

Only if product decision confirms it:

- Membership / paywalled articles
- Writer earnings / payouts
- Friend links
- Verified engineer credentials
- Advanced anti-abuse

**Exit:** Sustainable business model without harming knowledge sharing.

---

## Dependency Sketch

```text
Phase 0 (foundations)
    → Phase 1 (MVP publish + read + engage)
        → Phase 2 (notifications, publications, deeper stats)
            → Phase 3 (recommendations, digests)
                → Phase 4 (monetization, if desired)
```

Do not start Phase 2 features before MVP is stable unless a decision explicitly pulls one item forward.
