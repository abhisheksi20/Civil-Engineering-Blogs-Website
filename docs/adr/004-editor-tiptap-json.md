# ADR 004 — Editor (TipTap JSON)

## Context

Authors need a rich writing experience for long-form civil engineering articles.

## Problem

Choose a content model that supports structured editing and safe rendering.

## Options

1. TipTap/ProseMirror JSON
2. Markdown source
3. Raw HTML from a WYSIWYG

## Decision

Store article body as **TipTap JSON** in MongoDB.

- Edit with TipTap on the web app
- Validate shape lightly with Zod (JSON object)
- Sanitize/allowlist nodes when rendering to HTML on the client or server

## Trade-offs

- Structured and extensible for future embeds (diagrams, equations)
- Heavier than plain Markdown

## Consequences

- `articles.content` is a JSON document, not HTML
- Rendering components must not execute arbitrary HTML from users
- Word count derived from TipTap text extraction
