# Feedback

A signed-in reader emails a bug or a suggestion to the CivBlogs inbox.

> **Why:** [ADR 025](../adr/025-feedback-email.md)

## Form

`/feedback` asks whether this is an idea or something that is not working, where the reader was, and a message of at most 2,000 characters. Where is a dropdown of plain names, such as “Reading a story” and “Writing a story”, including “I am not sure”. The form is available after sign-in. The header links here for every visitor; a signed-out visit goes to the login page first.

## Mail

`POST /api/feedback` checks the session, then asks Brevo to send the message to `civilblogs.mail@gmail.com`. The From address is `MAIL_FROM`. Reply-To is the account email and display name. The body names the kind and the page in plain words, then the account and the message.

The route allows 5 requests per 15 minutes. A failed send shows “We could not send the email. Please try again in a few minutes.” The mail provider’s reason stays in the API log. The message is not stored in Postgres.

## Implementation status

- [x] Shared schema and length limits
- [x] `POST /api/feedback` for a signed-in reader
- [x] Brevo delivery to the inbox, with Reply-To
- [x] Feedback page and header link
- [x] Privacy notice mentions the email
