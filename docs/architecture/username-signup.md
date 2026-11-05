# Username signup

People join with a login name and a password. An email is not collected on the join form.

> **Why:** [ADR 031](../adr/031-username-signup.md)

## Data

`users.username` is required and unique. The API stores it in lowercase, so `YourName` and `yourname` are the same name.

`users.email` is optional. Postgres allows more than one empty email. When an address is stored, the existing unique index still applies.

New accounts set `slug` to the same value as `username`, so the profile address is `/u/<login-name>`. Existing accounts keep their slug. The migration copies `lower(slug)` into `username`.

## Join and sign in

`POST /api/auth/register` body is `{ username, password, displayName }`. A taken name returns 409. The profile slug is the login name. No mail code is consumed.

`POST /api/auth/login` body is `{ username, password }`. The API looks up `username` only. An email address is rejected. A miss and a wrong password both say “That user name or password is not right.”

The join page states that a forgotten password cannot be recovered until an email is added.

## Email codes

`POST /api/auth/email-verifications` and the challenge table remain. The join page does not call them. A later change can attach an email to the same account. Sign-in stays the user name.

## Delete

`DELETE /api/auth/account` body is `{ username }`. It must match the signed-in account after lowercasing. See [Account deletion](account-deletion.md).

## Implementation status

- [x] Shared login-name schema and length constants
- [x] Nullable email and required username, with existing rows filled from the profile slug
- [x] Register, sign in, and delete confirmation use the user name
- [x] Sign-in does not accept an email address
- [x] Join page says a forgotten password cannot be recovered without an email
- [x] Mail-code routes left in place and unused by the join form
- [ ] Adding an email to an existing account
