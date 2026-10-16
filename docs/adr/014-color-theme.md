# ADR 014 — Light and dark color theme

## Status

Accepted (2026)

## Context

Pages used one set of CSS variables for the page background, but components painted themselves with fixed Tailwind neutrals (`bg-white`, `text-neutral-900`, `bg-neutral-900`). A dark page background would leave white cards and black text. Readers need a switch that keeps the same layout in both themes.

## Decision

| Topic | Choice |
|--------|--------|
| Tokens | One set of CSS variables on `:root`, overridden by `html.dark` |
| Utilities | Tailwind `@theme inline` maps those variables to `bg-bg`, `text-ink`, `bg-primary`, and the rest |
| Primary controls | Invert with the theme: dark fill and light text in light mode, light fill and dark text in dark mode |
| Switch | Header button writes `civblogs-theme` (`light` or `dark`) and toggles the `dark` class |
| First visit | If nothing is stored, follow `prefers-color-scheme` |
| Flash | A script in the document head applies the class before paint |

Detail: [Color theme](../architecture/color-theme.md).

## Consequences

- New screens must use the token utilities. A hardcoded `bg-white` or `text-neutral-900` will not follow the switch.
- Primary buttons and active chips must set both the fill and `text-primary-foreground` (including hover), or the label disappears on the inverted control.
- The choice is stored in the browser only. It is not an account setting.
