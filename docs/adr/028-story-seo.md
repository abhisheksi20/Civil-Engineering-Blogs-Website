# ADR 028: Story pages for search

**Status:** Accepted

## Context

A published story was assembled in the browser after a second request. The first HTML was a loading skeleton, and every page shared one site title. Search engines could not read the story, and there was no list of public pages.

## Decision

| Topic | Choice |
|--------|--------|
| First response | The server sends the title, subtitle, and story text |
| Title | Each published story uses its own title |
| Description | The subtitle, shortened to 160 characters. If there is no subtitle, the title is used |
| Drafts | Stay off the public page and out of the sitemap. A signed-in author can still open their own draft. That page asks search engines not to index it |
| Sitemap | Home, each published story, and each profile that has a published story |
| Private pages | Sign-in, join, writing, saved stories, and feedback are left out of the crawl list |

Search ranking is not guaranteed by these pages. A public `https` address and a Search Console property are still required after launch.

## Consequences

- A reader and a crawler see the same story text in the first response.
- Drafts are not listed for search.
- Set `WEB_PUBLIC_ORIGIN` to the public site address so sitemap links are not `localhost`.

See [story SEO](../architecture/story-seo.md).
