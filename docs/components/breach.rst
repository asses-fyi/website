Breach component
================

Purpose and scope
-----------------

Breach is a proposed exposure-monitoring service. It records which user-authorized addresses, aliases, domains, or account identifiers are being monitored; obtains results from external breach-intelligence providers; normalizes and deduplicates findings; and notifies the user through App or CLI. It does not own the mail alias mapping, disable an alias, reset a third-party password, or claim access to private breach databases. The ``breach/`` workspace directory contains no implementation in the inspected tree.

Monitoring identities and minimizing provider disclosure
--------------------------------------------------------

The user's monitored object should be an opaque internal identifier plus a protected value, type, consent scope, provider-selection policy, and retention state. Alias can supply a list of aliases only after an explicit, revocable user request. Breach should not scrape Alias's database or receive message content. A user's parent address, each alias, a domain, and a credential identifier are separate monitoring subjects with separate consent and deletion behavior.

Provider adapters should expose capabilities, not pretend all sources have the same coverage. A provider may support a direct address query, a domain-level report, a prefix/range lookup, or only a manually reviewed notification feed. The adapter records provider name, provider-side record identifier if present, observation time, source publication time when known, match type, confidence, and limitations. It must distinguish “no result returned” from “no exposure exists”; provider coverage can be incomplete or delayed.

A privacy-preserving lookup is preferred when a provider supports it, but a hashed address is not automatically anonymous: email addresses have low entropy and can be guessed offline. Hash-prefix protocols designed for password corpus lookup do not automatically apply to email records. Breach must document exactly what is sent to each provider, whether the provider can infer the query, and its retention terms. The initial release should not accept plaintext passwords for monitoring. Password-derived checks require an explicitly reviewed protocol, local secret handling, and a clear distinction between password exposure and account exposure.

Processing lifecycle
--------------------

1. An account owner enables monitoring for a specific address or alias and selects permitted providers. The consent record includes purpose and revocation.
2. A scheduler groups only compatible queries, applies rate limits, and requests a provider adapter job. Provider secrets are held in the deployment secret store, not in the database or logs.
3. The adapter sends the minimum identifier and retrieves a bounded response. Timeouts, quota responses, malformed data, provider outage, and schema changes become typed outcomes.
4. The service normalizes source IDs and breach timestamps without merging two records solely because their names look alike. A provider result is stored as an observation with provenance; a deduplication key is scoped to provider and source record.
5. A notification is created only after policy checks and deduplication. It states the monitored alias, source, observation date, and known limitations, and links to a user action such as disable alias or review credentials. It does not infer causality or declare all associated accounts compromised.
6. Revocation prevents future scheduled queries and invokes provider deletion requests only where the provider supports them. Local records follow the declared retention policy.

Data ownership and interfaces
-----------------------------

A proposed ``ExposureObservation`` record contains an opaque subject ID, subject type, provider ID, source record ID, first-seen time, reported event time if supplied, matched data categories, confidence/coverage note, and state. Raw provider payloads are not retained by default; if retained for troubleshooting, they require a short TTL, access controls, and field-level redaction. App and CLI read normalized observations through an authenticated user-scoped API; they do not call providers directly.

Alias may emit a user-authorized monitoring snapshot; Breach returns only exposure observations and does not write alias state. Mail may optionally provide authenticated notifications but should not reveal subjects in mail transport logs. Deploy configures provider credentials, scheduler intervals, outbound network allowlists, rate limits, and deletion jobs.

Abuse, failure, and security
---------------------------

Attackers may submit arbitrary addresses to create expensive lookups, use the service to enumerate a provider, or trigger alarming false notifications. Enforce per-account quotas, domain verification where needed, query deduplication, provider-specific budgets, and abuse monitoring. Do not disclose whether another account monitors an address. A compromised Breach database could reveal users' identities and interests even if it contains no password plaintext; encrypt sensitive identifiers and minimize their retention.

Testing should use deterministic mock providers and recorded sanitized fixtures, not private breach dumps. Cover duplicate and reordered results, provider outages, rate limiting, changed provider schemas, consent revocation, deletion, false positive handling, per-alias attribution, and the fact that “no match” is not a clean bill of health. Provider choice, legal rights to data, confidence semantics, query privacy, notification channels, credential-related monitoring, and retention remain open. No direct private database access or operational monitor is claimed.
