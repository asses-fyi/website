Breach and exposure monitoring
==============================

The proposed component would compare selected addresses, aliases, domains, or credentials with external intelligence and report source, date, confidence, and limits. Plaintext passwords must not be submitted to an untrusted provider. Coverage, licensing, query privacy, false positives, retention, and alerts are open questions. No private database access or operational service is claimed. Results may guide alias disabling or credential review.

Threat model and result semantics
----------------------------------

The monitoring service has a sensitive database even if it never stores passwords: a list of monitored addresses can reveal a user's financial, medical, employment, or social relationships. Encrypt stored subjects where feasible, restrict service and operator access, separate account identity from provider query workers, and delete subjects promptly after consent is revoked under the declared retention policy. A keyed digest can reduce accidental disclosure in a database dump but is not anonymous because addresses have low entropy and the key or query oracle may be available.

A “match” means only that a source reported a record matching the submitted subject under that provider's semantics. It does not establish that a particular service caused the exposure, that the record is accurate, or that the user's current credentials are compromised. A “no result” means no record was returned by that source at that time; it does not mean the identifier has never been exposed. A provider outage or quota response is an unknown status. User interface and API must preserve these distinctions.

Credential exposure is especially sensitive. The initial design should monitor account identifiers and aliases only. It should never collect plaintext passwords for bulk lookup. If credential checking is considered later, specify a protocol that minimizes disclosure, use local secret handling, never log the credential, and review online/offline guessing risks. Password reuse risk cannot be measured safely by simply sending a password to a vendor.

Operations and review
----------------------

External adapters should have separate credentials and egress allowlists, response-size/time limits, provider-specific quota accounting, and a kill switch. The query scheduler must avoid repeated requests that let an attacker use ASSES as a provider-enumeration proxy. Domain monitoring requires proof of domain control and explicit scope because it can return findings for addresses the user does not own. Notification content should not include more exposed fields than necessary.

Use synthetic fixtures and provider sandboxes for tests. Review provider terms, provenance, false-positive correction, user appeal, data deletion, incident response, and coverage gaps before enabling a provider. ASSES currently has no provider contract, private breach database access, or operational monitoring service.

