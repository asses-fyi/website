Ecosystem boundaries
====================

Mail, alias management, cryptographic operations, clients, and monitoring have different trust and availability requirements. Membership in the ecosystem does not automatically make a component trusted.

Cancer and Scarf retain their own structures and release decisions. Any integration needs documented interfaces, user consent, and compatible threat models. Service hosting, authentication, updates, and local operation remain open questions.

Data ownership matrix
---------------------

Mail owns SMTP session state, message queue state, encrypted message objects, and the minimum delivery index. Alias owns domains, public alias records, parent-destination bindings, and reverse-route tokens. Core owns cryptographic operation contracts and local key handles, not account records or network queues. Breach owns consent records, provider configuration references, and source-labelled observations. App/CLI own local preferences and user actions. Deploy owns deployment configuration, service identities, secrets, and operational logs. No service should bypass the owner through a shared SQL database.

This matrix intentionally keeps private keys out of hosted Mail and Breach. Alias may know which mailbox an alias reaches, but should not need message content. Breach may receive a user-approved identifier but not read all aliases by default. Deploy operators remain privileged to infrastructure metadata and may replace server binaries, so a hosted service cannot promise protection from a malicious operator unless clients verify signed releases and key transitions.

Failure isolation
------------------

If Breach is unavailable, mail delivery remains available and the UI marks monitoring as delayed. If Alias is unavailable, Mail cannot safely resolve a recipient and must return a retryable error rather than send to a default mailbox. If Core lacks a provider, operations requiring that capability fail closed. If App is unavailable, direct client or CLI access may remain possible only if its authentication and API are designed. Cancer and Scarf are not runtime dependencies of Mail unless an explicit integration is approved.

The monorepo label is intentionally avoided: repositories have independent histories, languages, build systems, and licenses. Integration occurs through documented contracts and released adapters, not by moving directories together. Current repository status and non-integration evidence are summarized in :doc:`../development/repositories`.

