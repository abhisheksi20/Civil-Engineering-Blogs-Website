# Account deletion

A signed-in person can delete their own account from their profile.

> **Why:** [ADR 020](../adr/020-delete-account.md)

## Request

`DELETE /api/auth/account` with `{ "username": "..." }`. The schema is `deleteAccountSchema`. The login name is trimmed, lowercased, and must match the account. A wrong name returns 400. No session returns 401.

The browser proxy clears `civblogs_session` when the delete succeeds.

## What is removed

The user row. Database cascades remove sessions, articles, article bodies, comments, likes, bookmarks, follows, reports filed by that person, and reading history.

Before the delete, the API lowers `comment_count` and `like_count` on stories that stay up, and lowers `reply_count` on comments that stay up. A reply thread under a deleted comment is included in that count.

## Profile

The owner’s profile shows “Delete account”. The form asks for the login name and parses it with `deleteAccountSchema` before it sends the request. After success the app signs out and returns home.

## Implementation status

- [x] Confirm-by-login-name schema
- [x] Delete route and session cookie clear
- [x] Counter updates for stories that remain
- [x] Profile control
- [x] Privacy notice points at the profile control
