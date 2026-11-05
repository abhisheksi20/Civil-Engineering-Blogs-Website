# ADR 020 — Delete account

## Status

Accepted (2026)

## Context

The privacy notice told people to email `civilblogs.mail@gmail.com` to delete an account. The product had no way to do that while signed in.

## Decision

| Topic | Choice |
|--------|--------|
| Route | `DELETE /api/auth/account` |
| Confirm | The body login name must match the signed-in account ([ADR 031](031-username-signup.md)) |
| Effect | The user row is deleted. Sessions, stories, comments, likes, and follows go with it |
| Counts | Comment, reply, and like counts on other people’s stories are reduced first |
| Browser | The session cookie is cleared, the same way sign-out clears it |

Detail: [Account deletion](../architecture/account-deletion.md).

## Consequences

- A person who cannot sign in still uses the contact email on the privacy page.
- Stories by that person leave the public site.
- Threads under a deleted comment are removed with that comment.
