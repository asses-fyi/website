Deployment and operations
========================

Deploy is a proposed place for reproducible infrastructure configuration. It does not currently contain deployment implementation in the inspected workspace. A deployment must keep service processes, keys, DNS, and operator access inside a documented trust model; Infrastructure-as-Code is not itself a security guarantee.

Proposed service topology
-------------------------

A minimal hosted deployment may contain an Internet-facing SMTP edge, a private Mail processing service, an Alias policy store, an encrypted message store, an authenticated user API, a Breach scheduler/adapter, and a key-independent App frontend. Core operations that use private keys should execute on a user-controlled client. Network segmentation should prevent the SMTP edge from directly querying unrelated databases; Mail calls Alias through an authenticated internal interface and stores only the result it needs.

The edge needs DNS MX, address and reverse DNS, SPF, DKIM signing for outbound mail, DMARC policy, TLS certificates, abuse contacts, rate limits, and documented retry queues. DNS examples in :doc:`../components/mail` are placeholders. A public mail host must not be deployed until deliverability, bounce handling, spam/abuse operations, provider reputation, and incident response are staffed.

Configuration and secrets
-------------------------

Configuration should be typed, versioned, validated at startup, and separated from secret material. Public values include listen address, domain list, maximum message size, retention policy identifier, and provider adapter names. Secret values include SMTP credentials where applicable, provider API tokens, database credentials, and signing keys. Inject secrets from a managed secret store or protected file descriptor; do not commit them, pass them in command arguments, include them in diagnostics, or bake them into container images.

A sample fragment may document shape without implying a supported schema::

   schema_version = 1
   public_domains = ["asses.fyi"]
   max_message_bytes = 26214400
   require_authenticated_internal_calls = true
   storage_key_provider = "user-public-key"
   breach_lookup_enabled = false

This is illustrative only. The production schema, defaults, reload semantics, and environment variable mapping are undecided. Unknown security-related configuration should fail closed. Changes to key IDs, domains, or retention need an explicit migration plan.

Operations and failure recovery
-------------------------------

Deploy must define encrypted backups, database recovery, queue replay, key rotation, certificate renewal, system patching, access review, monitoring, and incident response. Backups of ciphertext still contain sensitive metadata and may be correlatable; encrypt backups and test restore procedures. Restoring data without the recipient private keys does not restore access. Conversely, key backups may restore access to historic messages and must be protected separately.

Metrics should avoid addresses, subjects, tokens, and message content. Useful aggregates include queue depth, SMTP response class, encryption-provider errors, storage latency, and provider quota state. Logs need a short retention and redaction policy. Alerts should distinguish mailbox delivery failures, key-provider unsupported state, certificate expiry, DNS failures, abuse spikes, and a breach intelligence provider outage.

Deployment tests should provision isolated test domains, validate DNS and TLS, prove secrets are absent from image layers and logs, exercise restore and queue retry, reject invalid configuration, test outbound network restrictions, and verify least-privilege service accounts. Hosting region, providers, infrastructure-as-code tool, container strategy, data residency, high availability, disaster recovery objectives, and operational ownership are unresolved. No ASSES infrastructure is currently running.

Network and secret boundaries
-----------------------------

A proposed network policy exposes inbound SMTP only on the designated MX edge and authenticated user API only behind a separately configured ingress. Database and queue ports remain private. Mail-to-Alias and Breach-to-provider traffic use narrowly scoped service identities and egress rules. Core private-key operations stay on user-controlled clients; Deploy does not inject mailbox private keys into Mail containers. Provider credentials are scoped per adapter and rotated independently.

Public DNS requires MX plus address records for MX targets, reverse DNS aligned with outbound policy, SPF, DKIM public keys, and a DMARC record. These records identify operational ownership and can be enumerated; they do not secure mailbox contents. TLS certificate issuance and renewal need monitoring. MTA-STS and DANE are policy choices that require DNS and certificate operations. Do not publish example/test records from this documentation into production zones.

Database migrations use forward-compatible schema versions and a tested rollback/restore path. Encrypted payload format migrations are separate from SQL migrations and require client compatibility. Queue records, Alias mappings, Breach subjects, provider observations, and logs each have explicit retention and backup treatment. A restored snapshot must not resurrect revoked aliases or consent without reconciliation against a durable revocation/audit log.

A production readiness review should verify least-privilege service accounts, image provenance, dependency pinning, signed builds, secret scanning, log redaction, backup access, restore from clean infrastructure, DNS control recovery, incident contacts, provider outage behavior, and data deletion. No environment, account, cloud provider, live domain configuration, or incident response team is currently established.
