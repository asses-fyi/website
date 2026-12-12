Outbound identity separation
============================

Replies should use the conversation alias. A reverse alias can accept responses without disclosing the parent address. Sending must validate the permitted alias and reject accidental parent-address fallback. Headers and SMTP envelope fields both need testing. Reverse-alias protocol, abuse controls, and mapping lifetime are undecided.

Reply route lifecycle
----------------------

When a user replies to a message, the client identifies the original alias and asks Alias to authorize outbound use. For a recipient who should be able to reply without seeing the parent address, Alias allocates a cryptographically random opaque token under a reply domain, stores a mapping to mailbox ID, source alias ID, expiry, and policy state, then returns the public reverse address. The token is a routing capability and must not be predictable, reused across unrelated conversations, or logged. The required entropy, encoding, key rotation, and rate limit are protocol decisions to review.

Mail constructs a message whose ``From`` is the selected alias and whose ``Reply-To`` points to the reverse address when needed. The SMTP envelope sender used for bounces is a separate field; VERP-like bounce routing can accidentally disclose or correlate identity and must receive its own design. Before transmission, tests inspect actual envelope and headers to ensure no parent address appears in ``From``, ``Sender``, ``Reply-To``, ``Return-Path``, quoted text, or generated authentication results. DKIM signing occurs after final header mutation.

On inbound reply, Mail resolves the reply domain and Alias validates token state and destination. An expired or revoked token is rejected or quarantined according to policy, with no parent address in the SMTP response. Replies sent through mailing lists can alter the recipient field or strip headers; forwarding and bounce messages may not preserve the token. The user needs a way to reissue a route and to revoke it without disabling the original alias.

Abuse controls include token entropy and constant-time comparison where appropriate, per-token rate limits, message size caps, expiry, revocation, anti-enumeration responses, and sender abuse handling. Tests cover guessed tokens, replay, expired mapping, revoked alias, simultaneous rotation, mailing-list round trips, bounces, forwarded messages, and deactivated account. Exact token format and whether a reverse route is per-recipient, per-conversation, or per-alias are unresolved.

