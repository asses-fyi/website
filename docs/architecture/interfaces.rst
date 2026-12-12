Proposed component contracts
============================

This page defines common vocabulary for the reference design so component pages do not invent incompatible API or data semantics. These contracts are examples for review, not deployed interfaces. Local process calls, HTTP, gRPC, and message queues remain candidate transports; the logical operations and authorization rules matter before choosing a wire protocol.

Shared identifiers
------------------

Every database entity uses an opaque identifier with type distinction: ``AccountId``, ``MailboxId``, ``AliasId``, ``DomainId``, ``MessageId``, ``KeyId``, ``ExposureSubjectId``, and ``RequestId``. An ID is a locator, never authorization by itself. Public aliases and domains are separately represented as address values. Components must not accept an arbitrary mailbox ID without checking that the authenticated principal is authorized for it.

Email address parsing retains the original display/header value separately from a validated SMTP envelope address. Domains are canonicalized according to IDNA and DNS rules; localpart treatment follows the configured alias namespace policy and is not silently lowercased for arbitrary external addresses. Addresses in logs and metrics are redacted or keyed with a deployment-specific pseudonym; a fast hash of an address is not safe anonymization.

Logical operation boundaries
---------------------------

* **Mail → Alias:** ``resolve_recipient(domain_id, localpart, policy_epoch)`` returns a delivery decision, quarantine decision, or privacy-preserving SMTP rejection. It does not return a private parent email address.
* **Mail → Core:** ``seal_for_storage(mailbox_key_id, message_id, format_version, payload)`` returns an authenticated storage envelope or a typed error. The private key is unavailable to Mail. Exact call shape and whether Core uses HPKE or another reviewed construction are unresolved.
* **App/CLI → Mail:** user-scoped mailbox listing and envelope retrieval use authentication, authorization, pagination cursors, and rate limits. Clients do not submit a mailbox ID as proof of access.
* **Alias → App/CLI:** alias creation, disable, rotate-destination, and reverse-route operations require account-scoped authorization, idempotency keys for mutations, and a result that makes state change explicit.
* **Breach → external adapter:** a consented query contains only the selected subject and provider-specific minimum fields. Adapters return observations with source and coverage metadata, not a conclusion that the account is safe.
* **App/CLI → Core:** local cryptographic calls pass explicit key handles and format versions. Secret bytes never cross a generic application API or remote transport.

Proposed records
----------------

The storage payload and its clear index must be distinguishable. A proposed clear ``MessageIndex`` stores opaque mailbox/message/alias IDs, server-received time, encrypted-payload object ID, state, and format version. Sender, recipient headers, subject, body, and attachment names remain inside the encrypted payload by default. A proposed envelope includes a format version, suite ID, recipient key ID, encapsulated key or wrapped DEK, nonce/context fields required by the chosen standard, ciphertext, and authentication tag. The exact encoding must be specified before implementation; JSON is not automatically suitable for binary cryptographic envelopes.

A mutation API should carry an idempotency token scoped to the authenticated principal and operation. The server stores the outcome for a bounded period so retries do not create duplicate aliases or reverse routes. A request's authorization is evaluated at processing time; a stale policy epoch returns a conflict rather than applying an old routing decision.

Errors and versioning
---------------------

Common error classes are invalid input, unauthenticated, unauthorized, not found, conflict/stale version, rate limited, provider unsupported, transient dependency failure, permanent dependency failure, resource limit, and cryptographic authentication failure. Public errors should not reveal another user's address or alias existence. Internal traces may include opaque IDs, operation, version, and error class but not secrets or message content.

Every wire schema and encrypted format needs an independent version. Unknown major versions fail closed. Additive fields may be ignored only when the schema explicitly allows this; unknown cryptographic algorithms must never trigger fallback. Before standardizing a transport, prototype idempotency, deadlines, cancellation, multi-tenant authorization, and schema evolution over an in-process interface and one network transport.
