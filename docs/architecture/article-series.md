# Article series

A named sequence of posts by one writer, with a part number.

> **Why:** [ADR 019](../adr/019-article-series.md)

## Data

| Column | Meaning |
|--------|---------|
| `series_title` | Writer’s series name. Empty means the post stands alone |
| `series_part` | 1–99, or null when there is no series |

Limits live on `createArticleSchema` / `updateArticleSchema` as `SERIES_TITLE_MAX_LENGTH` (120), `SERIES_PART_MIN` (1), and `SERIES_PART_MAX` (99). The write form parses with those schemas before it submits.

## API

`POST` and `PATCH /api/articles` accept `seriesTitle` and `seriesPart`. Clearing the title on edit sets the title to `""` and the part to null.

`GET /api/articles/:slug` adds:

```json
{
  "series": {
    "title": "Bridge design",
    "part": 2,
    "total": 4,
    "parts": [{ "slug": "…", "title": "…", "part": 1, "current": false }]
  }
}
```

`series` is null when the post has no title or no part. `total` is the highest part number among visible rows. List items include `seriesTitle` and `seriesPart` so cards can show “Part 2 · Bridge design”.

## Reader

The article page and reading mode list every visible part. The current part is text. The others are links. Under the author in reading mode: “Bridge design · Part 2 of 4”. The end of reading mode uses the next higher part as “Next in this series”. If there is no later part, it keeps the next story in the same domain.

## Implementation status

- [x] Columns and migration
- [x] Zod limits and client parse
- [x] Series fields in post settings
- [x] Part list on the article and in reading mode
- [x] Next-in-series link
- [x] Part label on story cards
