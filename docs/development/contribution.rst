Contributing and review
=======================

Follow the guidance in the repository you are changing. Describe the problem, trust boundaries, data handled, failure modes, and interoperability needs. Cryptographic proposals should cite standards and maintained implementations. No ecosystem-wide contribution process or governance model exists. Label proposals clearly and review designs before describing them as implemented behavior.

Design proposal checklist
-------------------------

Before implementing a component feature, open a proposal that explains the user-facing purpose, asset and adversary, trust boundary, data fields processed, persistence and retention, dependency calls, API and format versions, error mapping, retry/idempotency behavior, abuse case, and rollback or revocation. Mark each statement as implemented evidence, proposed behavior, or unresolved choice. Include links to the owning component page and all affected cross-component pages.

For cryptographic changes, cite the exact current standard and implementation API, explain the complete construction and key lifecycle, state nonce and authentication requirements, include negative cases, and identify how independent interoperability will be tested. Do not use benchmark results as security evidence. A new primitive or custom wire format requires explicit review before code.

Implementation and review
--------------------------

Changes should remain within the owning repository and follow its build, style, and license instructions. Review both the happy path and failure path. For network parsers, add bounds and fuzz cases. For stateful operations, test concurrent requests, duplicate retries, authorization, migration, and rollback. For user interfaces, test keyboard and screen-reader use and ensure warnings communicate real choices. For operations, test secret redaction, least privilege, recovery, and teardown.

No ASSES-wide governance or code-owner policy exists yet. Cancer and Scarf maintain their own contribution rules; ASSES work must not impose changes on those projects without their maintainers. A proposal may be rejected or returned for more threat analysis; merging code does not automatically justify claiming a security property.

