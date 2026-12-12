Email exposure monitoring
=========================

Monitoring could track parent and alias appearances in breach intelligence. Per-alias results can suggest which service exposed an address. Providers may learn queried addresses; query privacy, provider choice, and retention need evaluation. ASSES has no private breach database access and no operational monitor. Exposure is a lead to investigate, not proof of cause.

Subject lifecycle and per-alias attribution
-------------------------------------------

A monitored subject is created only after explicit user consent. Alias may offer the user a list of active aliases, but Breach receives only the selected alias IDs and the minimum address data required by the chosen provider. Parent addresses and each alias are independent subjects. The consent record records purpose, provider set, creation time, and revocation state; disabling an alias does not automatically remove historic exposure observations, though it can stop future checks.

A finding links to the exact alias subject and provider observation, not to every identity in the account. It records provider, source event, observation time, event time if available, field categories, and confidence limitations. If the provider only reports a domain-level event, the UI must not claim a specific alias was found. If an address is inferred from user reports, distinguish that from a source-confirmed match. Results should be deduplicated without erasing provenance.

Provider query and notification
-------------------------------

Provider adapters enforce a common timeout, response-size cap, retry budget, rate limit, and schema version. A transient provider outage is recorded as unavailable; no response is not “clean.” If the provider receives a full email address, it can associate that address with the requester. A keyed HMAC stored by ASSES does not conceal the query from the provider once the plaintext is sent. Do not submit passwords. Any future password exposure workflow must adopt a provider protocol intended for that purpose and must not disclose raw credentials.

A notification includes alias/address context, provider/source name, reported date, observed date, match category, confidence, and next steps. It should not say “your account was hacked” unless the source supports that exact claim. Possible actions are to disable an alias, rotate a parent destination, inspect a service account, and change credentials directly at that service. Breach does not take these actions automatically.

Testing should use mock provider responses and synthetic addresses, including no-match, partial match, stale record, provider schema change, false positive, quota, timeout, consent revocation, and deletion request. Provider coverage, data-sharing agreements, query privacy, domain monitoring, credential support, notification transport, and retention remain undecided. See :doc:`../components/breach`.

The monitoring service boundary, observation record, provider lifecycle, consent, and testing model are specified in :doc:`../components/breach`.

