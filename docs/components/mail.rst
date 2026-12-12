Mail component
==============

Purpose and ownership
---------------------

Mail is the proposed SMTP-facing transport and message-processing service. It accepts mail for configured ASSES domains, validates the SMTP envelope, asks Alias for a routing decision, processes the RFC 5322/MIME message, encrypts the persistable payload through Core, and commits an accepted delivery to a durable queue or mailbox store. Mail owns SMTP sessions, queue state, message IDs, delivery attempts, and transport-facing diagnostics. Alias owns address rules and mapping policy; Core owns cryptographic operations; App and CLI own user interaction. No API or mail service is implemented.

Inbound SMTP workflow
---------------------

1. Resolve the recipient domain through DNS MX records and connect to the advertised MX host. A connection uses TLS according to the configured policy. SMTP STARTTLS is specified by RFC 3207; ordinary Internet SMTP commonly has opportunistic TLS, so Mail must not equate “STARTTLS was offered” with authenticated end-to-end privacy. MTA-STS or DANE policies can strengthen transport expectations when deliberately configured.
2. Parse SMTP commands as bounded protocol lines. Read ``EHLO`` capabilities, accept ``MAIL FROM``, then evaluate each ``RCPT TO`` independently. One SMTP transaction may have multiple recipients; Mail must not let an accepted recipient reveal another recipient in headers or logs.
3. Canonicalize the domain according to IDNA/DNS rules and apply the documented alias-localpart policy. The initial design should prefer ASCII aliases and reject unsupported SMTPUTF8 explicitly until internationalized localparts are tested end-to-end. Domain normalization must not silently rewrite the localpart.
4. Call Alias with the envelope recipient, domain ID, tenant/account context, and policy version. The result is a mailbox ID plus alias ID, a quarantine decision, or a permanent rejection. Mail must never request or expose the private parent destination to the SMTP peer.
5. After ``DATA``, enforce byte, line, recipient, MIME nesting, attachment, and parser-time limits before expensive work. Preserve the received bytes or a clearly specified canonical form. Do not execute HTML, remote resources, attachments, or archive contents during ingest.
6. Validate transport and abuse policy. SPF, DKIM, DMARC, malware scanning, and spam decisions are separate inputs with their own failure semantics. Header removal changes the signed representation; verify signatures before mutation and retain the original only if policy and storage protection permit. Authentication results are not proof that a sender is benign.
7. Construct a bounded storage payload, minimize removable metadata, and invoke Core with the mailbox's public storage key. Encrypt before committing any durable body bytes. Public-key or key-wrapping details remain unresolved; see :doc:`core`.
8. In one durable transaction, write the encrypted payload, minimal routing index, recipient alias ID, delivery timestamp, and idempotency/queue state. Send SMTP ``250`` only after durable acceptance. If the commit fails, return a transient error so the remote MTA retries; never claim acceptance and then silently lose a message.
9. Later, an authenticated client fetches the envelope over an authenticated channel, unlocks the private key locally, and asks Core to decrypt. Mail should not decrypt stored content on the server.

Illustrative SMTP conversation
------------------------------

The following is a protocol-shaped example only. Hostnames and the reserved documentation address are not live ASSES infrastructure::

   S: 220 mx.example.test ESMTP
   C: EHLO sender.example.test
   S: 250-mx.example.test
   S: 250-STARTTLS
   C: STARTTLS
   S: 220 Ready to start TLS
   C: EHLO sender.example.test
   C: MAIL FROM:<bounce@sender.example.test>
   C: RCPT TO:<order-7q4@shop.asses.fyi>
   S: 250 Recipient accepted for policy evaluation
   C: DATA
   S: 354 End data with <CRLF>.<CRLF>
   C: From: receipt@sender.example.test
   C: To: order-7q4@shop.asses.fyi
   C: Subject: Receipt
   C:
   C: Illustrative content
   C: .
   S: 250 Message queued after durable acceptance

The example omits TLS certificate validation details, extension negotiation, authentication results, spam controls, and the private key flow. Production behavior must follow the applicable SMTP and message-format specifications rather than this abbreviated transcript. See `RFC 5321 <https://www.rfc-editor.org/rfc/rfc5321.html>`_ and `RFC 5322 <https://www.rfc-editor.org/rfc/rfc5322.html>`_.

Example DNS shape
-----------------

An illustrative MX record might look like::

   shop.asses.fyi.  3600  IN  MX  10 mx.asses.fyi.
   mx.asses.fyi.    3600  IN  A   192.0.2.25

``192.0.2.25`` is reserved for documentation. Real deployment requires reverse DNS, SPF, DKIM, DMARC, TLS policy, abuse contacts, queue monitoring, and DNSSEC decisions. These records are not currently configured by this documentation.

Storage, errors, and operations
-------------------------------

The proposed store separates encrypted message bytes from a minimal clear index needed to locate a mailbox and order its messages. Clear fields should be limited to opaque mailbox and alias IDs, queue state, and timestamps; sender/recipient headers, subject, and body belong in the encrypted payload unless a documented feature requires a field. Even the remaining fields reveal activity and need retention limits. A database transaction should bind envelope metadata to ciphertext so swapping or relabeling records is detectable through authenticated context.

Malformed commands receive SMTP syntax errors; unsupported recipient syntax receives a permanent rejection; temporary database, provider, and downstream failures receive retryable responses before acceptance. Once Mail returns 250, queue recovery and duplicate delivery handling are Mail's responsibility. A stable internal message ID and idempotent storage operation prevent a retry from creating uncontrolled duplicate records. SMTP response text must not reveal whether a private alias exists; catch-all policy is defined in :doc:`alias`.

Test requirements include parser fuzzing, TLS policy tests, multi-recipient isolation, malformed MIME, oversized messages, crash between commit and SMTP reply, queue retry and duplicate delivery, alias timeouts, provider disabled, decryption by the owner, and verification that no clear body reaches persistent storage or logs. Operational decisions still open include SMTP daemon/library, queue backend, storage database, MTA-STS/DANE policy, abuse controls, retention, spam filtering, delivery size limits, and client retrieval protocol.

Queue record and protocol boundary
----------------------------------

A proposed queue record contains an opaque message ID, encrypted-envelope object ID, accepted recipient alias ID, mailbox ID, SMTP transaction outcome, enqueue time, attempt count, next attempt time, expiry, and a versioned delivery state. It must not copy the full DATA payload or clear subject into the queue table. The raw SMTP envelope sender may be needed for bounce handling but is sensitive and requires a retention limit. A normalized message ID from the sender is not trusted for deduplication because senders can reuse it; local idempotency should be derived from transaction context and controlled time windows without merging unrelated messages.

Alias resolution and encryption calls need explicit deadlines. A temporary Alias timeout before final acceptance maps to a transient SMTP response. A Core unsupported-provider result is not retried indefinitely and never changes the policy to plaintext. If a storage transaction commits but the caller loses its connection before receiving the result, a retry should find the committed local message by a server-generated acceptance key and return the prior result. If cross-system atomic commit is not possible, use an outbox or durable intermediate state and document the recovery worker; do not pretend that two independent databases share a transaction.

The client retrieval API should use account-scoped authorization and opaque pagination cursors. Mail returns the encrypted object and only those clear index fields needed for list display. If the product wants sender or subject previews, it must choose between storing those fields clear, deriving a separate protected index, or requiring client-side decrypt; the privacy cost must be documented. A server-side search index of plaintext headers would contradict a claim that only ciphertext is persisted.

Acceptance and verification tests
-------------------------------

An end-to-end fixture should submit a synthetic message using a local SMTP client, observe the final SMTP response, inspect the storage database to confirm no clear body/subject, fetch the envelope as an authorized test user, decrypt locally, and compare exact bytes. Repeat with a wrong key and tampered tag; verify no partial plaintext appears. Crash the service before and after commit, disconnect after the final response, trigger Alias/Core/database timeouts, fill the queue, and replay the same SMTP message. Verify queue recovery, duplicate semantics, retry bounds, quarantine policy, and redacted diagnostics. This test fixture is a future requirement, not a current test suite.

Protocol references include `RFC 5321 <https://www.rfc-editor.org/rfc/rfc5321.html>`_ for SMTP, `RFC 5322 <https://www.rfc-editor.org/rfc/rfc5322.html>`_ for message syntax, `RFC 3207 <https://www.rfc-editor.org/rfc/rfc3207.html>`_ for STARTTLS, and `RFC 6376 <https://www.rfc-editor.org/rfc/rfc6376.html>`_ for DKIM as updated by later RFCs. The selected parser/MTA and supported extensions remain undecided.
