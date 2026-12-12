Threat model
============

Scope and status
----------------

This is an initial threat-model framework, not a completed review or security guarantee. It covers a possible hosted email, alias, file, client, and monitoring deployment. Cancer and Scarf have their own threat assumptions and are not automatically covered by this model. The project must revise this document before implementation claims or production operation.

Assets
------

Assets include plaintext mail and files; mailbox private keys; public-key-to-account bindings; account credentials and session tokens; alias-to-mailbox and reverse-route mappings; message indexes and encrypted payloads; Breach monitoring subjects and provider results; server signing keys and provider credentials; DNS and mail routing configuration; backups; and software build/update artifacts. Availability and integrity matter alongside confidentiality: a user can lose access to ciphertext through key loss or a malicious mapping change.

Adversaries and capabilities
----------------------------

The design should consider an unauthenticated sender, spammer, malicious correspondent, compromised remote MTA, network observer, malicious or compromised provider, compromised deployment host, database thief, insider with operational privileges, compromised user endpoint, malicious browser extension, and software supply-chain attacker. They may send malformed MIME, replay SMTP transactions, enumerate aliases, exploit parser differences, steal credentials, query breach services, change DNS, alter ciphertext records, or observe access patterns.

Trust boundaries
----------------

Public SMTP is untrusted input. Mail's parser and edge are exposed to Internet traffic. Alias is trusted for routing policy but should return only opaque destinations. Core is trusted to invoke reviewed cryptography, but it does not authenticate keys by itself. App/CLI are user-facing and may be compromised; server-side authorization must not trust their client-supplied IDs. Deployment operators can generally observe infrastructure metadata and may replace server code. External breach services see the fields sent to them. Backups and logs are separate stores with their own access controls.

Security objectives
-------------------

The target is to prevent a database-only compromise from directly revealing message bodies when encryption occurred correctly and private keys remain uncompromised; prevent ordinary recipients from learning the parent's private destination; make alias exposure attributable; detect tampering of encrypted payloads; limit provider disclosure; and contain malformed input through bounded parsing. These objectives do not imply anonymity, prevent endpoint malware, guarantee mail delivery, or hide sender, recipient domain, traffic timing, source IP, or access patterns from every operator.

High-risk scenarios and mitigations
-----------------------------------

* **Recipient key substitution:** bind a public storage key to an authenticated account, notify on changes, support key fingerprints or another verified channel, and reject stale or revoked keys. A server that controls both account and key directory may still substitute keys unless clients verify changes.
* **SMTP parser abuse:** bound line length, message bytes, nesting, decompression, and CPU; fuzz parsers; avoid executing content; isolate attachment processing.
* **Alias enumeration:** uniform public SMTP responses for unknown and disabled aliases, rate limits, abuse monitoring, and no externally observable per-alias timing if practical. Quarantine policy must avoid turning catch-all into unbounded storage.
* **Key compromise:** separate keys by purpose, support rotation/revocation, keep private keys client-side, and document that long-lived recipient keys can expose archived ciphertext. Recovery copies widen trust.
* **Webmail script compromise:** treat delivered JavaScript and update infrastructure as trusted key-handling code, or prefer a local/native cryptographic client. Content Security Policy and no third-party scripts reduce but do not eliminate this risk.
* **Breach provider privacy:** send only consented identifiers, measure query leakage and retention, use provider adapters and budgets, and avoid plaintext password submission.
* **Metadata leakage:** minimize logs and clear indexes, but state that SMTP peers, DNS, network operators, and server administrators still see some routing metadata.

Out of scope and review
-----------------------

Coercion, global passive traffic analysis, compromised endpoints, malicious operating systems, physical access, service denial, and universal inbox deliverability are not solved by at-rest encryption. Before implementation, enumerate attacker access per deployment, operational roles, key recovery, abuse, incident response, and data-retention periods. Independent review should include architecture, protocol, implementation, dependency, and deployment review; none has occurred for ASSES.
