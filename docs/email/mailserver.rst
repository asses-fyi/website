Custom mailserver
=================

A custom mailserver is intended to control routing and storage policy. It would accept configured domains, apply alias rules, and pass messages to processing and encryption. Operating mail creates deliverability, abuse, queue, DNS, backup, and patching duties. SMTP peers see routing metadata; TLS protects transport hops, not participating servers. Software, hosting model, and operational objectives are undecided; no ASSES mailserver is available.

MX, TLS, and message submission
--------------------------------

A public receiving MTA is addressed through DNS MX records. A sample configuration for documentation only is:

.. code-block:: dns

   shop.asses.fyi. 3600 IN MX 10 mx.asses.fyi.
   mx.asses.fyi.   3600 IN A 192.0.2.25

The IPv4 address is reserved for examples and is not a deployable endpoint. MX target resolution, IPv6, reverse DNS, DNSSEC, delivery retry, and provider reputation all require production configuration. The receiving side advertises supported ESMTP extensions and STARTTLS. RFC 3207 defines STARTTLS but it does not make all SMTP hops end-to-end encrypted. Outbound delivery should validate peer certificates and define whether a failed TLS policy causes deferred delivery or explicit failure; MTA-STS and DANE are candidates for stronger domain policy.

Message authentication is separate from transport encryption. SPF evaluates authorized envelope senders; DKIM validates a signature over selected headers and body; DMARC evaluates alignment for the visible From domain. ASSES's own outbound domains need SPF, DKIM key rotation, and a DMARC policy. Inbound verification signals may be recorded, but they cannot prove that the content is harmless. Any header changes after signature verification should be documented because they can invalidate the signature.

Illustrative configuration and protocol limits
-----------------------------------------------

The following is a proposed shape, not a schema or currently supported configuration::

   listen = "0.0.0.0:25"
   domains = ["asses.fyi", "shop.asses.fyi"]
   max_message_bytes = 26214400
   max_recipients_per_transaction = 20
   tls_mode = "policy-required-for-submission"
   storage_acceptance = "commit-before-250"

The Internet-facing inbound MTA usually cannot require SMTP AUTH from every peer, while authenticated submission by an account owner must require authentication. These are separate listeners and policies. Enforce RFC command sequencing, bounded lines, command/data timeouts, recipient limits, connection concurrency, and rate limits. Reject unsupported SMTPUTF8 clearly until address and MIME handling are complete.

Queues, retry, and failure semantics
------------------------------------

Before final ``250`` after DATA, Mail must have committed a durable encrypted record or durable encrypted queue item. Temporary failures return a 4xx class so the sender retries; permanent syntax or policy failures return a 5xx class. After acceptance, a worker retries transient storage or downstream delivery errors with bounded exponential backoff and jitter, preserves the original envelope, and moves exhausted work to a reviewable dead-letter state. A queue item has an opaque message ID, attempts, next-attempt time, and policy version. Duplicate delivery is expected when a remote sender does not receive the final reply; idempotency must prevent duplicate local records without relying on the untrusted sender's Message-ID header.

Do not log DATA bodies, credentials, full addresses, or reverse-alias tokens. Metrics should use response class, queue age, parser failure category, and provider error class. Operational controls include disk-pressure admission, queue quotas per domain, bounce-loop suppression, abuse reporting, log retention, backup encryption, restore drills, and administrator access review.

The exact MTA implementation, queue store, mailbox API, TLS requirements, spam and malware scanners, DNS hosting, high-availability topology, and bounce policy are open design choices. See :doc:`../components/mail` for the full processing lifecycle.

