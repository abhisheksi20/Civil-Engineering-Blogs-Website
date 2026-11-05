# ADR 012 — Email verification OTP

## Status

Accepted (2026). The mail-code routes remain. Joining no longer uses them — see [ADR 031](031-username-signup.md).

## Context

Registration created a user and a session as soon as the form was submitted. Nothing checked that the address could receive mail.

The API already runs on Render. A free Brevo account can send from a dedicated Gmail address (`MAIL_FROM`) after that sender is verified. The local API key is stored as `SMTP_KEY`.

## Decision

| Topic | Choice |
|--------|--------|
| When the user row is created | Only after a valid email code. No unverified users. |
| Code | 6 digits, HMAC-SHA256 with `EMAIL_OTP_SECRET`, 10-minute expiry |
| Challenge storage | One `email_verification_challenges` row per email. Replaced on resend. |
| Limits | 60-second resend cooldown, 3 sends per 15 minutes per email, 5 wrong attempts |
| Sender | Brevo REST API (`https://api.brevo.com/v3/smtp/email`) using `SMTP_KEY` and `MAIL_FROM` |
| Register API | `POST /api/auth/register` requires `code` in addition to email, password, and display name |
| Send API | `POST /api/auth/email-verifications` with `{ email }` |
| Test delivery | `example.com` / `example.org` / `example.net` are not sent to Brevo. A preview route exists only when `NODE_ENV` is not `production`. |

Living detail: [Authentication & authorization](../architecture/authentication-authorization.md).

## Consequences

- Existing clients that call register without `code` receive `400`.
- Production must set `EMAIL_OTP_SECRET`, `SMTP_KEY`, and `MAIL_FROM`. The API refuses to boot in production without `EMAIL_OTP_SECRET`.
- The preview route must stay unregistered in production so codes are not readable over HTTP.
- Swapping Brevo later means replacing `email-delivery.ts` only.
