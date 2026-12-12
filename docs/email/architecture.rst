Email architecture
==================

Separate transport, alias policy, message processing, and key custody even if deployment choices later combine them. Incoming mail would resolve the domain and alias, reject disabled destinations, minimize removable metadata, and encrypt content before storage. Delivery envelopes, timing, and server logs may still reveal information. Outbound mail must authorize the alias and prevent fallback to the parent address. These paths are proposals.

Receive path in detail
----------------------

The proposed service separates the public SMTP envelope from the RFC 5322 message headers. SMTP ``RCPT TO`` is the delivery instruction; a visible ``To`` header may be absent, stale, or deliberately misleading. Mail sends the envelope recipient to Alias and receives an opaque route decision. It never resolves an alias by inspecting message body text. Catch-all policy is applied by Alias after exact enabled-alias lookup, with quotas and quarantine decisions attached to the domain policy.

Mail parses the message under byte, MIME depth, header count, part count, and CPU limits. It records which transformations it performs. The original bytes may need temporary retention to diagnose parser or signature issues, but should not be persisted unencrypted. SPF/DKIM/DMARC evaluation is completed before any header mutation that would invalidate signatures. Tracker blocking belongs primarily in a message client, because a server cannot remove a remote image reference from an encrypted body without altering the message. HTML should be rendered in an isolated, non-executing view.

After policy checks, Mail asks Core to encrypt a bounded payload using the recipient mailbox public storage key. Mail commits an encrypted envelope and the minimal index in a durable transaction. The index uses opaque IDs and timestamps, not address strings or subject lines by default. Only after durable commit may SMTP receive success. If storage or Core fails before acceptance, Mail returns a retryable response; if acceptance already occurred, Mail owns retry and deduplication.

Send and reply path
-------------------

An authenticated user selects an alias and composes a message in App or CLI. Alias verifies that the user owns and may send from that identity, and may allocate a reverse route. A client applies OpenPGP only when explicitly requested and after recipient-key verification. Mail then constructs transport headers and envelope fields, applies outbound domain authentication such as DKIM, and submits through an SMTP delivery queue. It must not copy the parent address into ``From``, ``Reply-To``, ``Sender``, ``Return-Path`` or bounce handling unless the user explicitly selected that behavior. A reply to an opaque reverse-route recipient resolves through Alias to the original mailbox and alias. Mailing lists, forwards, bounces, and address rewriting can break this association and need interoperability tests.

Data ownership and unresolved decisions
----------------------------------------

Alias owns address-to-mailbox policy; Mail owns SMTP protocol and queue state; Core owns cryptographic primitives and envelope encoding; App/CLI own user consent and local display; Deploy owns domain, TLS, queue, storage, and retention configuration. No component reads another's database. The exact API transport, mail retrieval protocol, message format, spam policy, custom-domain verification, parent-address meaning, HTML sanitization policy, at-rest envelope suite, key backup, and maximum message limits are unresolved. The first milestone must prove durable encrypted acceptance and owner-side decryption before adding forwarding, PGP, or monitoring.

Component ownership is specified in :doc:`../components/mail`, :doc:`../components/alias`, and :doc:`../components/core`. The detailed flow above is a proposed interaction across those boundaries, not a running service.

