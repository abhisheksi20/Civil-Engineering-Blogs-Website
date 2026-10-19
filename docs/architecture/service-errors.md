# Service errors

Mail and picture failures that only an operator can fix.

> **Why:** [ADR 026](../adr/026-service-errors.md)

## What the reader sees

| Failure | Code | Sentence |
|---|---|---|
| Mail provider rejected the send, or mail settings are missing | `EMAIL_UNAVAILABLE` | We could not send the email. Please try again in a few minutes. |
| Picture storage is not set up | `MEDIA_UNAVAILABLE` | Pictures cannot be added right now. |
| A picture was not accepted by the picture host | — | The picture could not be added. Try again. |
| A story picture was not added on this site | `INVALID_IMAGE_URL` | Add pictures with the picture button in the editor. |
| A page crash in the browser | — | Something went wrong. Please try again. |

The provider name, IP allow-list, and credential hints are written with `console.error` and are not part of the JSON body.

Wrong password, a wrong code, and “Image must be 100 KB or smaller” stay specific, because the reader can fix those.

## Implementation status

- [x] `EmailDeliveryError` for mail send and missing mail settings
- [x] `MediaUnavailableError` when picture storage is not set up
- [x] Picture-host responses are not shown in the editor
- [x] Page crash screens use a fixed sentence
