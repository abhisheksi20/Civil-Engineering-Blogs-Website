# Story SEO

How a published story is exposed to search.

> **Why:** [ADR 028](../adr/028-story-seo.md)

## Story page

`/articles/:slug` loads the story on the server, including the session cookie so the author can still open a draft. The first HTML includes the title, the subtitle, and the story body. Likes, comments, and reading progress still load in the browser.

The page title is the story title. The short description is the subtitle, cut at 160 characters. The document head also points at the construction-site photo for the tab icon and for link previews. A draft sets `noindex`. Anyone who is not the author gets “Article not found” and no story text.

## Sitemap and crawl rules

`/sitemap.xml` lists:

- `/`
- `/articles/:slug` for published stories only (`sort=all`, pages of 50)
- `/u/:slug` for authors of those stories

Drafts are not included. `/robots.txt` allows the public site and skips `/write`, `/login`, `/register`, `/bookmarks`, `/feedback`, and `/api`.

Links use `WEB_PUBLIC_ORIGIN` when it is set. Otherwise they use `http://localhost:3000`.

## Implementation status

- [x] Server-rendered story title, subtitle, and body
- [x] Per-story title and description
- [x] Construction-site photo in the document head
- [x] Drafts excluded from public HTML and the sitemap
- [x] Sitemap of home, published stories, and public profiles
- [x] Crawl rules for private pages
