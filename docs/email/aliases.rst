Email aliasing
==============

An alias is disclosed to a particular service or context and maps to a controlled destination without exposing the parent inbox. Distinct aliases help attribute unwanted mail or a reported exposure. Alias records need protected mappings, enabled state, and access controls. Delivery depends on :doc:`catch-all`; destination changes use :doc:`parent-rotation`; reply identity is in :doc:`outbound-identity`. Syntax, collision, and abuse policies remain open.

Creation and resolution contract
---------------------------------

A user creates an alias by choosing a domain and localpart, confirming its purpose, and asking Alias to reserve it for a mailbox. The service verifies domain ownership before enabling custom-domain delivery. A create operation returns an opaque alias ID, canonical public address, state, and version. Repeating a request with the same idempotency token returns the same result; conflicting ownership returns a conflict without revealing the current owner's identity.

At SMTP time, Mail passes the envelope recipient to Alias. Exact enabled aliases take precedence over a catch-all rule. Alias returns only a mailbox ID, alias ID, policy epoch, or a quarantine/reject decision. It does not send mail or read stored messages. Mail records the IDs alongside encrypted storage; Breach can receive a user-authorized alias snapshot for monitoring but cannot enumerate aliases on its own. App and CLI manage state through an authenticated account-scoped API.

State and disabling behavior
-----------------------------

A proposed alias lifecycle is ``pending`` (domain or user approval incomplete), ``active``, ``disabled``, and ``retired``. Disabled addresses should stop new message acceptance according to a defined SMTP response policy, while already stored mail remains tied to its stable alias ID. A tombstone prevents immediate reuse from routing old correspondents to a different mailbox. Re-enabling requires an authorized owner action and an audit event. Whether an alias can be permanently purged depends on abuse, legal, and data-retention requirements.

Per-alias policy may cover allowed inbound, outbound sender use, reverse-route replies, monitoring consent, and expiry. Each policy change increments a version so Mail can detect stale decisions. Sensitive alias-to-mailbox mappings are encrypted at rest where practical and excluded from ordinary logs. Domain routing and mail body encryption are distinct: an alias is not a cryptographic key and does not hide the domain from a recipient.

Abuse and testing
-----------------

Attackers may guess common localparts, submit mail to random catch-all names, or use alias creation to generate disposable spam identities. Apply account/domain quotas, verification, rate limits, reserved-name rules, and a non-enumerating response policy. Test exact-match precedence, case and Unicode handling, domain verification, concurrent alias creation, idempotent retries, disable/re-enable, stale versions, race with SMTP DATA, reverse alias authorization, and ensuring no API returns another mailbox's mapping. Localpart normalization and custom-domain policy remain open; see :doc:`identity-separation` and :doc:`catch-all`.

The API ownership and proposed resolver record are expanded in :doc:`../components/alias`. Mail calls that resolver; App/CLI administers aliases; Breach uses alias IDs only after user consent.

