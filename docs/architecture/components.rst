Component responsibilities
==========================

The workspace names future components: **core** (proposed cryptographic boundary), **mail** (mail handling), **alias** (address rules), **breach** (exposure workflows), **cli** and **app** (interfaces), **spec** and **deploy** (specifications and operations), and **website** (project reference). These names do not prove implementation. Cancer and Scarf are independent projects documented under :doc:`../communication/index`. Responsibilities and APIs remain provisional.


Component-level responsibilities, illustrative contracts, failure behavior, and testing expectations are expanded in :doc:`../components/index`. The proposed service interactions are collected in :doc:`interfaces`; these are design references only and are not implemented APIs.

Component graph and boundary rules
----------------------------------

A proposed dependency direction is::

   App / CLI ──authenticated user API──> Mail
      │                                  │
      ├──user consent──> Alias <─────────┘
      ├──consented subject──> Breach ──provider-specific query──> External source
      └──local key operation──> Core <──public key/envelope── Mail and file workflows

   Deploy configures service identities, DNS, secrets, storage, and operations.
   Cancer and Scarf remain independent projects unless separately integrated.

The diagram is logical, not a process topology. A local deployment could combine processes; hosted deployment could separate them. Regardless of process layout, data ownership and authorization stay explicit. A UI never receives database credentials. Mail receives only a route decision from Alias. Breach receives only subjects the user selected. Core does not own or query application accounts. Deploy can configure components but should not gain unnecessary access to message plaintext or private user keys.

Provisional language direction
------------------------------

Earlier website content described Rust as the intended language for ASSES components. The inspected ``core``, ``mail``, ``alias``, ``breach``, ``cli``, ``app``, ``spec``, and ``deploy`` directories do not contain implementation files, so there is no compiler, crate boundary, or language policy to verify. Rust is therefore a project direction to preserve in planning, not evidence of working Rust software. Cancer currently combines a C networking core with a C++/Qt interface; Scarf is C11. These projects should not be rewritten or forced into Rust for integration.

Dependency rules should be testable: only Mail calls Alias for recipient resolution; only the owner-approved client handles private keys; only Breach adapters access external intelligence sources; and no service silently makes another repository a mandatory runtime dependency. If a proposal violates one of these rules, update the architecture and threat model first.

Rollout order
-------------

Define IDs and errors in :doc:`interfaces`; review cryptographic and storage boundaries in :doc:`core` and :doc:`cryptography`; implement alias resolution before network delivery; prove encrypted durable Mail acceptance in a local environment; then add client retrieval, reverse routes, PGP, and monitoring. Deploy should remain disabled for public traffic until DNS, abuse operations, incident response, backups, and recovery tests are ready. This order is an engineering proposal, not a release schedule.
