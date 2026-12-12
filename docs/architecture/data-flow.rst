Data flow and trust boundaries
==============================

This page describes one proposed hosted reference flow. It is not a deployed design. The most important boundary is that public SMTP and external intelligence providers are untrusted inputs, while user private keys remain outside Mail and Breach. The logical contracts are collected in :doc:`interfaces`; Mail and Alias responsibilities are specified in :doc:`../components/mail` and :doc:`../components/alias`.

Inbound message sequence
------------------------

1. A sender's MTA looks up the recipient domain's MX record and opens SMTP to the configured edge. DNS points to infrastructure and reveals a domain association; it is not a secret.
2. Mail negotiates supported SMTP extensions and a transport security policy. STARTTLS protects one hop when negotiated and validated, not the full path from the sender to the user's device. Mail records transport facts needed for abuse and delivery decisions under limited retention.
3. Mail receives ``MAIL FROM`` and one or more ``RCPT TO`` values. Each envelope recipient is resolved independently. Header ``To`` and ``Cc`` fields are message content and must not be trusted as the actual delivery list.
4. Alias resolves an explicit alias or catch-all policy. The result contains opaque IDs and a policy epoch. Unknown addresses follow a configured quarantine or rejection policy; SMTP responses are shaped to avoid alias enumeration.
5. After DATA is accepted, Mail bounds input size and parses RFC 5322 headers and MIME structure. It retains enough original bytes to preserve interoperable message semantics. It does not fetch remote images, execute HTML, open attachments, or trust filename extensions.
6. Mail evaluates authentication and abuse signals. SPF uses SMTP envelope and source IP context; DKIM validates a domain signature over selected headers/body; DMARC evaluates alignment for the visible From domain. Results are signals with known limitations, not proof of benign content. Any later header/body transformation can invalidate signatures and must be recorded as a transformed representation.
7. Mail constructs a message payload and removes only fields covered by an explicit minimization policy. It requests a storage envelope from Core using the mailbox's public key. Core returns ciphertext and format metadata; Mail never obtains the corresponding private key.
8. Mail commits the envelope, minimal index, and queue state transactionally. It sends final SMTP success only after durable acceptance. On failure before commit, a retryable SMTP error is returned. A crash after commit but before the response can cause a duplicate SMTP delivery, so an idempotency/deduplication strategy is required.
9. App/CLI authenticates as the mailbox owner, asks Mail for encrypted records, and obtains the private key through an approved local unlock flow. Core authenticates/decrypts the envelope locally. Authentication failure yields no partial plaintext.
10. The client renders an inert message view. Remote content and attachments require separate user action. The client may offer OpenPGP handling if the payload itself is an OpenPGP message; storage encryption is a different layer.

Illustrative transfer
---------------------

An alias such as ``order-7q4@shop.asses.fyi`` is a public address. It resolves to opaque ``alias_id`` and ``mailbox_id`` values. A sample receipt may be encrypted as an envelope containing an encrypted RFC 5322/MIME payload. The clear database index can contain opaque IDs, server receive time, ciphertext object ID, and format version; sender, subject, and recipient headers stay in the protected payload by default. This example is a proposed layout, not a committed schema.

Other flows
-----------

Outbound mail begins with an authenticated owner action. Alias authorizes an alias and may allocate a reverse-route token. App/CLI composes the message and Core may apply OpenPGP signing/encryption if selected. Mail applies outbound policy, generates required DKIM signatures after transformations, submits over SMTP, and records delivery state without logging plaintext. Replies to the reverse address resolve to the original mailbox/alias mapping; the parent destination is not placed in the outgoing header.

File encryption is local-first: the user selects a recipient key or password, Core produces a versioned encrypted artifact, and an optional App/CLI transfer stores only that artifact. Breach monitoring starts from an explicitly consented subject; Breach sends provider-minimized queries and records source-labelled observations. A result can suggest disabling an alias, but Breach does not perform that action without a separate authorized request.

Failure and recovery boundaries
-------------------------------

A DNS, TLS, Alias, storage, Core, or external provider failure has different consequences. Before SMTP acceptance, Mail returns a transient failure when retry is safe; after acceptance, Mail owns retry and queue recovery. Alias outage must not become permissive catch-all routing. Core unsupported or wrong-key errors must not select weaker encryption. Breach provider outage becomes “unknown/unavailable,” never “no exposure.” App authorization failure returns no data even if the requested opaque ID exists.

Clear metadata, timing, IP addresses, domain lookups, provider queries, backup access, and endpoint compromise remain privacy or security exposures. Encryption at rest does not hide delivery timing, traffic volume, access patterns, or the recipient identity from the hosting operator. A deployment must document each trust boundary and retention schedule before claiming metadata minimization.
