Alias component
===============

Purpose and data ownership
--------------------------

Alias owns public address rules, catch-all policy, subdomain policy, parent-destination references, and reverse-alias mappings. It answers routing questions for Mail but does not accept SMTP, persist message bodies, decrypt mail, or send mail itself. Its primary output is an opaque mailbox destination and policy result. It must not return the owner's private parent address to the SMTP peer or to unrelated application services.

A proposed relational model has ``Domain`` (canonical domain ID and verification state), ``Alias`` (opaque alias ID, localpart, domain ID, state, policy flags), ``Mailbox`` (opaque owner-controlled mailbox ID and public encryption-key IDs), ``Destination`` (private, replaceable destination record), and ``ReverseRoute`` (random token, alias ID, remote correspondent binding, expiry, state). These are conceptual records, not committed schema. Address strings should not be used as foreign keys because users may rotate or rename them.

Resolution workflow
-------------------

1. Mail passes the original SMTP recipient and trusted receiving-domain context. Alias rejects malformed syntax before any database query.
2. Alias normalizes the domain through the configured IDNA profile. For an ASSES-managed alias namespace, a practical first version should accept ASCII dot-atom localparts and define case folding explicitly; it should reject unsupported SMTPUTF8 instead of guessing. RFC localpart semantics are not universally case-insensitive, so a custom-domain policy must preserve enough original form to avoid routing surprises.
3. Alias looks for an explicit enabled alias. A disabled tombstone should prevent the same name from being silently rebound to a different person. Deleted alias state and retention are policy decisions.
4. If no explicit alias matches, Alias evaluates the domain's catch-all rule. It returns a quarantine or prospective-alias route only when that rule permits it. It does not invent a destination by parsing the localpart.
5. Alias returns an opaque ``mailbox_id``, ``alias_id``, decision code, policy version, and expiry or version token. Mail records those identifiers with the accepted message.
6. Mail encrypts and stores the message. Alias stores no message bytes, subject, sender body, or private decryption key.

The operation should be idempotent for an equivalent domain, recipient, and policy version. A policy change between SMTP RCPT and DATA must either be detected using a version token or resolved again before durable acceptance. The exact transaction boundary between Mail and Alias remains open; a stable decision token can prevent stale authorization without granting Alias direct access to Mail storage.

Proposed interface
------------------

The following Rust-like shape is illustrative and deliberately omits serialization and transport details::

   enum RouteDecision {
       Deliver { mailbox_id: MailboxId, alias_id: AliasId },
       Quarantine { intake_id: IntakeId, reason: QuarantineReason },
       Reject { smtp_class: SmtpClass, reason: PublicReason },
   }

   fn resolve_recipient(
       domain_id: DomainId,
       localpart: RecipientLocalpart,
       policy_epoch: PolicyEpoch,
   ) -> Result<RouteDecision, ResolverError>;

A public SMTP rejection must not disclose whether an alias belongs to a particular person. Internal errors distinguish not found, disabled, policy denied, timeout, database unavailable, and stale policy. SMTP maps them to privacy-preserving 5xx or retryable 4xx codes. Full recipient strings must be redacted from normal logs.

Parent destination and rotation
-------------------------------

Aliases refer to a stable mailbox identity, which in turn has an active destination binding. Rotation changes that private binding, not addresses already given to services. For server-side ASSES mail storage, the stable mailbox ID is the route and a parent email address may be a separate optional contact or forwarding destination; the project must decide this distinction before implementation. If an external forwarding destination is enabled, forwarding is a new SMTP transmission and may expose plaintext to a third party unless it is re-encrypted under a separately agreed scheme.

Reverse aliases
---------------

When a user sends from an alias, Alias can issue an unguessable token under a dedicated reply domain. The token maps to a mailbox ID, source alias, allowed conversation, expiry, and revocation state. Mail validates the token on inbound reply, resolves it to the correct mailbox, then removes the token before exposing the message to the user. The mapping is sensitive: access should be limited to the resolver, audited with opaque IDs, and deleted or expired on a defined schedule. Token length, collision probability, sender binding, replay behavior, mailing-list handling, and reply lifetime require a reviewed protocol.

Failure handling and testing
---------------------------

A Mail caller must receive an explicit timeout and retry safely; it must never treat timeout as permission to forward to a parent address. Database failure cannot become a permissive catch-all. Tests should cover normalization edge cases, mixed-case domains, unsupported localparts, exact-match precedence, disabled alias tombstones, catch-all disabled/enabled, subdomain policy, duplicate creation, stale policy epochs, parent rotation during delivery, reverse-token guessing and revocation, and log redaction.

Open decisions include record schema, transaction consistency, alias creation UX, custom-domain verification, wildcard precedence, quota and abuse policy, privacy-preserving SMTP responses, retention of deleted mappings, reverse-token format, and whether catch-all unknowns are quarantined or accepted automatically. Related pages: :doc:`../email/aliases`, :doc:`../email/catch-all`, :doc:`../email/parent-rotation`, and :doc:`../email/outbound-identity`.
