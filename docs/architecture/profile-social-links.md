# Profile social links

Optional pages a person can show under their published stories.

> **Why:** [ADR 027](../adr/027-profile-social-links.md)

## Fields

`PATCH /api/users/me` accepts `social` with any of `linkedin`, `facebook`, `x`, `instagram`, and `youtube`. Each value is empty or an `https` address on that site (`x.com` and `twitter.com` both count for X; `youtu.be` counts for YouTube). The limit is 300 characters. The columns on `users` default to an empty string.

`GET /api/users/:slug` returns those strings on `user.social`. The email is still removed.

## Profile

Under **Published articles**, each filled address is an icon link that opens in a new tab. There is no written label next to the icon. On your own profile, **Where can people find you?** lets you add or clear them. The form checks the shared schema before it sends the request.

## Implementation status

- [x] Shared schema and host checks
- [x] Columns and `PATCH /api/users/me`
- [x] Icon row under published stories
- [x] Owner form on the profile
- [x] Privacy notice mentions the links
