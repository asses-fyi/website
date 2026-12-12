Parent address rotation
=======================

The parent address is a replaceable destination. Aliases should remain stable when the user changes that destination. Rotation would update protected mappings, verify delivery, handle queued mail, and support rollback before retiring the old route. Mapping storage, notification, multiple destinations, and account recovery remain open questions.

Rotation transaction
--------------------

Treat a parent destination as a private, versioned mapping behind stable mailbox and alias IDs. A rotation request should authenticate the owner, validate the new destination or mailbox, create a pending version, perform a confirmation step, and atomically set it active. Delivery reads the active version and records the version used. During cutover, a short overlap may be required for in-flight queue work; old destination retention must have an expiry and must not cause duplicate delivery. Rollback should restore the prior version only while that destination remains verified.

The public address does not change. Alias continues to resolve to the same mailbox ID, while an internal destination binding changes. If “parent address” means an external forwarding address rather than an ASSES mailbox, the forwarding hop is a separate disclosure: the external provider sees the forwarded message and may store plaintext unless content encryption is understood by the recipient. The project must settle this term before implementation.

Security and failure behavior
-----------------------------

A compromised session must not silently rotate the destination. Require re-authentication or a second factor for this high-impact account change, notify through an independent channel, and expose an audit event that omits the full new destination. Concurrent rotations use a version/ETag and return conflict instead of last-write-wins. If confirmation expires, leave the previous destination active. If the destination is unreachable, preserve the existing route and show a retryable setup state. Tests cover duplicate request tokens, racing inbound deliveries, queued messages during cutover, rollback, deletion of the old destination, and notifications that do not leak sensitive mapping data.

