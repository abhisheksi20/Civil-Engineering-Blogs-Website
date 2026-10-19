# ADR 025 — Feedback by email

## Status

Accepted (2026)

## Context

Readers need a way to report a bug or suggest a change. The site owner reviews those notes in the CivBlogs mailbox. An admin screen is not part of this.

## Decision

| Topic | Choice |
|--------|--------|
| Who | A signed-in account |
| Form | An idea or something that is not working, a message, and a dropdown of plain page names (including “I am not sure”) |
| Delivery | Brevo sends the note to `civilblogs.mail@gmail.com` |
| Reply | Reply-To is the account email |
| Storage | The message is not written to the database |

Detail: [Feedback](../architecture/feedback.md).

## Consequences

- The inbox receives the note only when Brevo accepts it.
- A reader who is not signed in is sent to sign in before the form.
- Five messages per 15 minutes is the limit for one client.
