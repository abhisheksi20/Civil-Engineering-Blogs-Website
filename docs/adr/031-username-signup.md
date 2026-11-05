# ADR 031 — Join with a login name

## Status

Accepted (2026-11-05)

## Context

Most early readers will not want to give a personal email just to try the site. Accounts today are keyed by a required email, and joining asks for a mail code first ([ADR 012](012-email-verification-otp.md)). Display names are not unique, so they cannot be the login.

A forgotten password cannot be reset without an email. That limit has to be said on the join page.

## Decision

| Topic | Choice |
|--------|--------|
| Join | Login name, display name, and password. No email and no mail code on the form |
| Login name | Unique, stored lowercase. Letters, numbers, and single hyphens. 3–32 characters. `admin`, `support`, and `civblogs` are reserved |
| Display name | Still required, still not unique |
| Profile address | New accounts use the login name as `slug` |
| Email | Column stays. It is optional. A unique index still applies when an address is present |
| Mail codes | `POST /api/auth/email-verifications` stays in the API and is unused by the join page |
| Sign in | User name and password. An email address is not accepted. A wrong name or password returns the same message |
| Delete | The confirmation body is the login name, not an email |
| Existing rows | `username` is filled from the current profile slug |

Detail: [Username signup](../architecture/username-signup.md).

## Consequences

- Someone who forgets a password before an email is added cannot recover the account.
- [ADR 012](012-email-verification-otp.md) still describes the mail-code mechanism. Joining no longer calls it.
- [ADR 020](020-delete-account.md) confirmation is now the login name.
