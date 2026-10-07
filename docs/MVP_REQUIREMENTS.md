# MVP Requirements

MVP = minimum product that proves the core loop:

> **Author publishes a civil engineering article → Reader discovers and reads it → Reader engages and follows.**

Status: **Confirmed** — decisions locked 2026-10-03.

---

## MVP User Stories

### Auth & Profile

- As a visitor, I can sign up and sign in.
- As a user, I can edit my profile (name, bio, avatar, headline).
- As a reader, I can view an author’s public profile and their published articles.

### Writing

- As an author, I can create, edit, and delete drafts.
- As an author, I can write rich text (headings, paragraphs, lists, quotes, links).
- As an author, I can upload images and set a cover/featured image.
- As an author, I can assign civil engineering domain(s) and free-form tags.
- As an author, I can choose a content type (article, case study, tutorial, design note).
- As an author, I can publish and unpublish an article.
- As an author, I can see word count while writing.

### Reading & Discovery

- As a visitor, I can open a public article by URL and read it.
- As a visitor, I can browse a home feed of recent/published articles.
- As a visitor, I can filter or browse by civil engineering domain.
- As a visitor, I can search articles by title/content/tags.
- As a visitor, I can open a topic/tag page listing related articles.

### Engagement

- As a signed-in reader, I can like/react to an article.
- As a signed-in reader, I can comment on an article.
- As a signed-in reader, I can bookmark/save an article.
- As a signed-in reader, I can follow/unfollow an author.
- As an author, I can see view count on my articles.

### Safety

- As a user, I can report an article or comment.
- As an admin, I can hide reported content and suspend abusive accounts.
- API has rate limiting and input validation.

---

## Explicitly Not in MVP

- Publications / editorial workflows
- Highlights / passage comments
- Personalized recommendation engine
- Email digests
- Membership paywall / payouts
- Revision history / draft share links
- Reading lists (beyond simple bookmarks)
- Standards/code tagging system
- Verified engineer badges

---

## Initial Domain Taxonomy (proposed)

```text
Structural
Geotechnical
Transportation
Water Resources / Hydraulics
Environmental
Construction Management
Surveying / GIS
Materials
Earthquake / Seismic
Urban Planning / Infrastructure
```

Content types:

```text
Article
Case Study
Tutorial
Design Note
Site Report
Opinion
```

---

## Acceptance Checklist

- [ ] Auth works end-to-end
- [ ] Draft → publish → public read works
- [ ] Domains + tags appear on story and discovery surfaces
- [ ] Feed + search return expected results
- [ ] Like, comment, bookmark, follow persist correctly
- [ ] View count increments
- [ ] Report flow reaches admin queue
- [ ] Responsive layout usable on phone and desktop
- [ ] API validated with Zod; errors centralized
