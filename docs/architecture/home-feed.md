# Home feed

How the public story list chooses **Latest**, **Trending**, **Following**, and **All**.

> **Why:** [ADR 013](../adr/013-home-feed-sort.md) for the first three public sorts. [ADR 017](../adr/017-following-feed.md) for Following. [ADR 029](../adr/029-story-list-pages.md) for pages of 20.

The sidebar topic (`domain`) still applies on top of the sort. **All stories** in the sidebar means every topic, not the All tab.

## Sorts

| Sort | Query | Order |
|------|--------|--------|
| Latest | `published` and `publishedAt` within 7 days | Newest first |
| Trending | Same 7-day window, and at least one like, comment, or view | Score descending, then newest |
| All | `published`, no date cutoff | Newest first |
| Following | Published stories by people the signed-in reader follows | Newest first |

Score, calculated on read:

`likeCount × 3 + commentCount × 5 + viewCount × 1`

Those counts already live on the article row and change when someone likes, comments, or opens a story. The feed does not write a score back.

`authorId` requests (profile, drafts) ignore `sort`.

## API

`GET /api/articles?sort=latest|trending|all|following&domain=&q=&page=&limit=20`

The home page asks for 20 stories at a time. Under the list, **Previous** and **Next** move through `page` when there is more than one page. Page 1 leaves `page` off the address. Switching tab, topic, or search starts again at page 1.

Following requires a session. Without one the API returns 401 and the home tab asks the reader to sign in.

Default when `sort` is omitted is the previous list: all published articles, newest first. The home page always sends a sort. Latest omits the query param in the browser URL.

## Web

- Tabs on `/`: `apps/web/src/app/page.tsx`
- Topic links keep the current sort: `apps/web/src/components/sidebar-nav.tsx`
- Weights: `packages/shared/src/feed.ts`
- List query: `apps/api/src/domains/articles/services/articles.service.ts`
- Each card shows the story’s cover picture when that story has one. Stories without a cover stay text.

## Implementation status

- [x] Latest, Trending, All, and Following on the home feed
- [x] Score computed at read time from article counts
- [x] Domain filter kept when switching sort
- [x] Profile and draft lists ignore sort
- [x] Home list pages of 20, with Previous and Next
- [x] A story card shows its cover picture when the story has one
- [ ] Pre-aggregated trending table for a larger event volume
