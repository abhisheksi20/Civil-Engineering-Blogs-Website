# Reading mode

A full-screen reading view for one article.

> **Why:** [ADR 015](../adr/015-reading-mode.md)

## What the reader sees

The article page keeps a **Read** button and a “N min read” line (200 words per minute). A bar at the top of the window fills as the normal page scrolls. The fill is `--progress` (near-black in light mode, neon `#c6ff3d` in dark mode) and the track is `--progress-track`.

**Read** opens a view that covers the header, sidebar, likes, and comments. It keeps the title, subtitle, author, and body. The bar on that view has:

- Exit, or Escape
- Minutes left, from the same word count
- The existing light/dark switch
- Contents, from `h2` and `h3`
- Smaller and larger text (`sm`, `md`, `lg`)
- Column width (narrow, normal, wide)

At the end of the column: the next part of the same series when this story has one, otherwise the next published story in the same domain, then a control that closes the view and scrolls to comments. Series details are in [Article series](./article-series.md).

Clicking a figure in the article, in either view, opens it large. Escape closes the figure first.

## Storage

| Key | Where | Values |
|-----|--------|--------|
| `civblogs-reading` | `sessionStorage` | `1` while reading mode should reopen on the next article |
| `civblogs-reading-size` | `localStorage` | `sm`, `md`, `lg` |
| `civblogs-reading-width` | `localStorage` | `narrow`, `normal`, `wide` |

Colors use the theme tokens (`bg-bg`, `text-ink`, `bg-primary`). The figure scrim stays black with white text in both themes.

## Code

- Article page: `apps/web/src/app/articles/[slug]/page.tsx`
- View: `apps/web/src/components/reading-mode.tsx`
- Figures: `apps/web/src/components/figure-lightbox.tsx`
- Time and heading ids: `apps/web/src/lib/reading.ts`

The next story is `GET /api/articles?domain=&sort=all&limit=20`. No new API.

## Implementation status

- [x] Reading mode hides site chrome and keeps the story
- [x] Choice lasts for the browser tab and clears on exit
- [x] Read time and scroll progress
- [x] Heading list from the article body
- [x] Copy a link to a heading
- [x] Text size and column width
- [x] Figure zoom
- [x] Next story in the same domain
- [x] Resume the scroll position from a previous visit
