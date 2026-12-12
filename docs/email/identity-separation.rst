Identity separation
===================

Identity separation groups disclosed addresses and communication contexts so that one service does not automatically learn every address a person uses. It combines aliases, domain and subdomain choices, outbound sender identity, and careful handling of parent destination mappings.

A user could assign a unique alias to a service and group selected addresses under purpose-specific subdomains such as ``shop.asses.fyi`` or ``bank.asses.fyi``. Different addresses make exposure easier to attribute. Reusing a domain across contexts can still make those identities linkable, so the user should choose whether grouping is worth that signal.

Inbound delivery resolves an alias without revealing the parent inbox to the sender. Outbound replies use the conversation alias, with reverse-alias routing where needed. The alias-to-parent mapping is sensitive system data and requires access control, retention limits, and a recovery design.

Identity separation is not cryptographic anonymity. Mail providers, DNS records, correspondents, traffic patterns, and account recovery may still link activities. No address-management implementation is currently available.

Data model and user workflow
----------------------------

The user should create an alias with an opaque internal alias ID, a public address, a purpose label stored privately, and policies for inbound, outbound, and monitoring behavior. The purpose label should not be put into the address by default because it can expose relationship context. A service-specific localpart such as ``order-7q4`` is less revealing than ``medical-clinic@example`` but cannot prevent the service from correlating account data it already holds.

A mailbox can group several aliases for retrieval while keeping independent enable/disable state. A stronger separation may use separate mailbox keys or accounts, at the cost of more recovery and switching work. Subdomains also create a visible grouping signal. The product should let users understand these trade-offs instead of treating more aliases as equivalent to anonymity.

When one alias is exposed, the user can stop its inbound route, remove or replace its outbound identity, and create a new alias for that service. A breach monitor can attach an observation to that alias ID. Parent-address rotation is separate: it changes a private destination binding and should not require disclosing a new address to every service. These operations require stable IDs so that a historical report does not silently point to a newly assigned alias.

Privacy limits and acceptance tests
-----------------------------------

Identities can still be correlated through shared account names, phone numbers, payment details, browser fingerprints, message content, delivery timing, DNS, common domains, or forwarding infrastructure. ASSES can reduce accidental address reuse and some direct address linkage, but cannot control the service recipient or a compromised endpoint. Tests should verify that UI labels and analytics do not upload purpose notes, that outgoing headers use the selected alias, that reverse replies do not reveal the parent, and that disabling one alias does not redirect it to another user's mailbox.
