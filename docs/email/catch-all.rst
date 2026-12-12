Catch-all domains
=================

Catch-all routing accepts mail for unprovisioned addresses, so a user can create a distinct address during registration. Arbitrary recipients should not automatically become durable stored aliases: approval, abuse controls, rate limits, and disabled-address handling need design. A domain can reveal association with its operator. Catch-all alone does not hide metadata or encrypt messages.

Routing policy and first contact
---------------------------------

For a domain with catch-all enabled, Alias first performs exact lookup. If no enabled alias exists, it applies the domain's catch-all rule and checks whether the domain/account has capacity. The system should not create a permanently active alias row for every arbitrary recipient before the user accepts it. A safer initial policy is to accept unknown recipients into a bounded quarantine with an opaque intake ID, expose the sender/subject only after client-side decryption, and let the user promote the address into a named alias or reject it. If a product chooses automatic aliases, it must rate-limit creation, cap pending records, and provide one-action disable/retire behavior.

SMTP responses create a trade-off: rejecting unknown localparts reveals which addresses exist, while accepting every address can invite abuse. A domain can choose a uniform temporary acceptance response followed by quarantine, or uniform rejection for a strict allowlist. This policy must be consistent and documented; it cannot vary based on whether a guessed address belongs to a particular owner. Queue quotas and expiry prevent catch-all from becoming unlimited storage.

Example routing decision
-------------------------

Suppose ``shop.asses.fyi`` has explicit alias ``order-7q4`` and a catch-all rule for mailbox ``mbx-42``. Mail for ``order-7q4@shop.asses.fyi`` resolves to the explicit alias ID. Mail for ``unknown-91@shop.asses.fyi`` either goes to a pending quarantine under the configured policy or receives a uniform rejection; it must not be forwarded to a guessed parent address. A user promoting it creates a stable alias ID and applies the domain's outbound/reply settings. These names and IDs are illustrative.

Catch-all depends on a functioning MX and Alias service. Alias outage fails closed or returns a retryable SMTP error; it must never send all recipients to a default public inbox as a fallback. Monitoring may track exposure only after the alias is accepted and the user opts in. Tests should include random-recipient floods, response timing, quota exhaustion, disabled catch-all, Alias outage, duplicate delivery while pending, and the difference between explicit alias and catch-all audit records.

