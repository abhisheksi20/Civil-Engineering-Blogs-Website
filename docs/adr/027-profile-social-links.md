# ADR 027: Optional profile social links

**Status:** Accepted

## Context

A reader should be able to open an engineer’s LinkedIn, Facebook, X, Instagram, or YouTube page from the profile. Those addresses are optional, and a wrong site in the wrong box would send people somewhere unexpected.

## Decision

Each network is an optional `https` address stored on the user. The shared schema accepts an empty string, which clears that icon, and rejects any other host. The public profile shows one icon per filled address under the published stories. The account email stays off the profile.

## Consequences

- A Facebook box cannot hold a link to another website.
- Icons appear only for the addresses the person saved.
- The privacy page says these links are public when added.

See [profile social links](../architecture/profile-social-links.md).
