Roadmap
=======

The roadmap is an ordering of investigation, not a delivery promise. First specify trust boundaries, threat model, key ownership, formats, and retention. Then implement and review small cryptographic operations before connecting them to network services. Explore mail routing and storage, and evaluate external project integrations only against documented interfaces and compatible threat models. No dates are committed.

Suggested delivery gates
-------------------------

**Gate A — specification:** approve a threat model, message lifecycle, key custody, format versions, data retention, abuse policy, and error taxonomy. Decide the meaning of “parent address,” the public alias namespace, and whether mailbox content can be read only by clients. No deployment occurs at this gate.

**Gate B — Core prototype:** implement a small library wrapper around a reviewed provider, publish test vectors, test wrong-key and tamper failures, and settle provider-disabled behavior. Do not connect the first prototype to SMTP until it proves private-key ownership and a versioned envelope.

**Gate C — local end-to-end mail fixture:** run a local SMTP sender, Mail, Alias, encrypted store, and a local client. Test SMTP retry after the final response is lost, alias lookup failure, storage crash, key rotation, and owner decryption. Use synthetic messages and reserved example domains.

**Gate D — security and interoperability:** review the format, test against independent clients and mailers, fuzz parsers, document DNS and transport, complete abuse and incident procedures, and audit dependencies. Only after operational readiness should a public mail host be considered.

**Gate E — additional features:** add outbound reverse aliases, PGP, breach providers, file encryption, and user interfaces one at a time with separate threat and privacy reviews. Cancer and Scarf integration proposals require their own maintainers, API compatibility work, and no change to independent project ownership.

Each gate requires evidence: code references, test results, reviewed decisions, and deployment status. Dates and staffing are not known, so this sequence does not promise delivery. A gate may fail and send work back to design.

