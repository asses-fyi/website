Subdomain separation
====================

Subdomains such as ``shop.asses.fyi`` and ``bank.asses.fyi`` can group identities by purpose and may support distinct routing policies. Names are public and can reveal a relationship, so grouping itself has privacy consequences. DNS and the mail system must implement any policy difference; subdomains do not provide cryptographic separation.

DNS and identity grouping
-------------------------

A subdomain is a DNS namespace, not an identity vault. A possible arrangement is ``shop.asses.fyi`` and ``bank.asses.fyi`` both delegated to an ASSES-controlled MX host, while Alias applies separate domain IDs and policy versions. A sample MX shape is shown in :doc:`mailserver`; this page does not configure DNS. Each subdomain should have explicit domain verification, allowed alias syntax, catch-all policy, outbound signing identity, and abuse limits.

Using one parent zone makes operational control simpler but lets correspondents, DNS observers, and certificate transparency readers correlate the names. Custom domains can reduce the visible common suffix but require domain ownership verification and DNS changes. The system should not imply that two subdomains are cryptographically unlinkable. Separate account records, keys, and retention may reduce internal correlation, but global traffic and DNS can still link activity.

Policy and lifecycle
--------------------

Alias stores a domain ID and its policy. A policy may select permitted localparts, catch-all behavior, outgoing From identities, monitoring scope, and reverse-route domain. Mail uses the domain ID when resolving recipients; it does not infer policy from a string suffix. Domain removal must account for queued mail, existing aliases, DKIM keys, monitoring subjects, and bounce handling. A domain should enter a retiring state before DNS records are removed so that the service can stop accepting new mail predictably.

Tests should verify exact DNS target behavior, subdomain isolation, domain-ownership renewal, policy inheritance (prefer no implicit inheritance), downgrade to no catch-all, custom-domain deletion, and mail signatures per domain. Open decisions include DNS provider, verification method, IDNA profile, certificate issuance, and whether users can attach custom domains.

