# Medium Feature Analysis

Reference inventory of Medium.com capabilities. We use this as a **feature checklist**, not a UI/UX blueprint. Our civil engineering platform will design its own look and information architecture.

Last updated: 2026-10-03

---

## 1. Accounts & Profiles

| Feature | Description | Priority for us |
|---|---|---|
| Sign up / sign in | Email and social auth | MVP |
| Public author profile | Bio, avatar, about, pinned stories | MVP |
| Follow writers | Follow people you want to read | MVP |
| Email notifications on new stories | Opt-in alerts when followed writers publish | Phase 2 |
| Complete profile requirements | Needed for some programs | Phase 2 |
| Export / import stories | Bulk move content in/out | Later |

---

## 2. Writing & Publishing

| Feature | Description | Priority for us |
|---|---|---|
| Rich text editor | Headers, bold/italic, lists, quotes, links | MVP |
| Images | Upload, captions, alt text, featured image | MVP |
| Drafts | Save work-in-progress | MVP |
| Publish / unpublish | Control visibility | MVP |
| Title + subtitle | Story metadata | MVP |
| Topics / tags | Categorize content | MVP |
| Word count | Writing aid | MVP |
| Embeds | Social posts, media, code blocks | Phase 2 |
| Table of contents | Auto/manual TOC for long posts | Phase 2 |
| Revision history | Version restore | Phase 2 |
| Share draft link | Preview before publish | Phase 2 |
| Unlisted publish | Link-only, not in feeds | Phase 2 |
| Pin story on profile | Highlight best work | Phase 2 |
| Import from elsewhere | Bring existing articles | Later |

---

## 3. Reading & Discovery

| Feature | Description | Priority for us |
|---|---|---|
| Home / feed | Personalized or curated story list | MVP |
| Search | Find stories, people, topics | MVP |
| Topic pages | Browse by topic | MVP |
| Story page | Clean long-form reading experience | MVP |
| Reading history | Track what you’ve read | Phase 2 |
| Personalized recommendations | “For You” style ranking | Phase 2 |
| Email digest | Daily/weekly recommended stories | Phase 3 |
| Trending / staff picks | Editorial or algorithmic boosts | Phase 2 |
| SEO-friendly story URLs | Discoverable via search engines | MVP |

---

## 4. Engagement

| Feature | Description | Priority for us |
|---|---|---|
| Claps / likes | Appreciation signal (Medium: 1–50 claps) | MVP (simpler like/react OK) |
| Comments | Discussion on stories | MVP |
| Highlights | Select text passages to save/share | Phase 2 |
| Highlight replies | Comment on a specific passage | Phase 3 |
| Share | Social / copy link | MVP |
| Follow topics / publications | Interest subscriptions | Phase 2 |

---

## 5. Library & Lists

| Feature | Description | Priority for us |
|---|---|---|
| Save / bookmark | Save for later | MVP |
| Reading lists | Curated collections (public/private) | Phase 2 |
| Follow others’ lists | Discover curated reading | Phase 3 |

---

## 6. Publications (multi-author magazines)

| Feature | Description | Priority for us |
|---|---|---|
| Create publication | Themed collection with editors | Phase 2 |
| Submit to publication | Writers pitch stories to editors | Phase 2 |
| Editorial review workflow | Accept / reject / feature | Phase 2 |
| Publication followers | Audience for the magazine | Phase 2 |
| Featured stories | Editors promote specific posts | Phase 3 |
| Custom domain for publication | Brand-owned blog surface | Later |

---

## 7. Membership & Monetization

| Feature | Description | Priority for us |
|---|---|---|
| Paid membership | Unlock member-only stories | Decision needed |
| Paywalled stories | Author marks story as members-only | Decision needed |
| Partner Program / writer payouts | Share membership revenue with writers | Decision needed |
| Friend links | Share paywalled story with non-members | Later (if monetization) |
| Ads | Currently not Medium’s model | Out of scope unless requested |

---

## 8. Analytics (Writers)

| Feature | Description | Priority for us |
|---|---|---|
| Views | How many people opened the story | MVP |
| Reads / read time | Engagement depth | Phase 2 |
| Referrers | Where traffic came from | Phase 2 |
| Follower growth | Audience metrics | Phase 2 |
| Earnings dashboard | Partner Program stats | Later (if monetization) |

---

## 9. Notifications & Communications

| Feature | Description | Priority for us |
|---|---|---|
| In-app notifications | Claps, comments, follows | Phase 2 |
| Email notifications | Configurable alerts | Phase 2 |
| Digest email | Personalized recommendations | Phase 3 |
| Push / mobile app | Native apps | Out of scope for v1 |

---

## 10. Moderation & Trust

| Feature | Description | Priority for us |
|---|---|---|
| Content guidelines | Community / quality rules | MVP (basic) |
| Report content | Flag spam/abuse | MVP |
| Admin moderation tools | Hide / remove / ban | Phase 2 |
| Human curation / Boost | Editorial quality signals | Phase 3 |
| Anti-spam / rate limits | Platform safety | MVP (API-level) |

---

## 11. Civil-Engineering-Specific Extensions (not on Medium)

These differentiate our product from a generic Medium clone:

| Feature | Description | Priority for us |
|---|---|---|
| Domain categories | Structural, Geotech, Transportation, Water, Construction, Environmental, etc. | MVP |
| Standards / codes tags | IS, ACI, Eurocode, AASHTO, etc. | Phase 2 |
| Content types | Article, case study, tutorial, design note, site report | MVP |
| Difficulty / audience level | Student, PE, researcher, contractor | Phase 2 |
| Diagram / drawing uploads | Engineering figures with captions | Phase 2 |
| Project location / context | Optional geo or project-type metadata | Phase 3 |
| Verified engineer badges | Optional credential verification | Later |

---

## Summary Mapping

```text
Medium core loop:
  Write → Publish → Discover → Read → Engage → Follow → Write again

Our product core loop (same, specialized):
  Civil engineer writes → Tags by domain → Readers discover by discipline
  → Read / save / discuss → Follow experts → Build professional knowledge base
```

UI/UX will be designed independently. Only product capabilities are borrowed as reference.
