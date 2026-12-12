ASSES Core boundary
==================

ASSES Core is a proposed boundary for reusable cryptographic operations and key handling. Its final API, implementation language, library choices, and relationship to the other repositories have not been decided. The workspace's ``core`` directory does not by itself establish an implemented library.

The boundary should keep network transport and product policy outside primitive operations. A caller should provide explicit inputs, receive typed errors, and retain responsibility only for lifecycle choices documented by the API. Sensitive buffers, provider selection, and unsupported operations need consistent behavior across platforms.

+-----------------------+------------------------------------------------------------+
| Responsibility        | Boundary decision                                          |
+=======================+============================================================+
| Primitive operations  | Use maintained implementations; no custom primitives      |
+-----------------------+------------------------------------------------------------+
| Key lifecycle         | Creation, storage, backup, and recovery remain unspecified |
+-----------------------+------------------------------------------------------------+
| Providers             | Avoid silent downgrade and ambiguous output                |
+-----------------------+------------------------------------------------------------+
| Integration           | No shared API with Scarf is established                     |
+-----------------------+------------------------------------------------------------+

A future Core design could evaluate Scarf as an independent implementation or dependency, but should not assume compatibility. Scarf currently documents C11 APIs for SHA-256, operating-system randomness, and optional libsodium-backed Argon2id and XChaCha20-Poly1305. Its nonce and key responsibilities must be understood before any integration proposal.

Open questions include the language and ABI, key serialization, platform secure-memory behavior, supported algorithms, provider selection policy, and how operations are tested and reviewed. The file encryption and email components should depend on a documented interface only after these decisions are made.

Callers and trust boundaries
----------------------------

Mail's caller relationship is asymmetric: Mail holds message bytes during SMTP processing and has access to a mailbox public storage key, but Core must never ask Mail for or return the mailbox private key. Core returns a serialized encrypted envelope or a typed error. The envelope version, key ID, and public suite metadata are identifiers for retrieval, not proof that the recipient key was authentic. Key Directory or account enrollment must bind a public key to the mailbox before Mail uses it. If that binding is missing or stale, Mail should defer acceptance or quarantine rather than encrypting to an unknown key.

A file operation starts in App/CLI, where the user selects recipient fingerprints or a password mode. Core performs key operations locally and returns an artifact to the caller; the caller handles file paths, permissions, overwrite, and transfer. Mail may later transport that artifact as an attachment but does not reinterpret the file envelope. Breach has no routine reason to call Core: its central function is external lookup and observation management, and introducing cryptographic calls there would not by itself make provider queries private.

Versioning and provider behavior
-------------------------------

A provider is an implementation choice behind an operation contract, not an algorithm-negotiation authority. The caller selects an approved operation purpose; Core resolves that purpose to an explicitly permitted suite and records the resulting suite ID in the envelope. A deployment must not pick a weaker suite because a stronger provider is absent. During a rolling upgrade, old and new readers must agree on the envelope version before writing new ciphertext. The format decoder can support multiple historical versions, but encryption chooses one configured current version.

Error mapping must preserve distinction between malformed input, unsupported suite, unavailable provider, key not found/revoked, authentication failure, resource exhaustion, and internal provider failure. Mail maps temporary provider unavailability to retry before SMTP acceptance. Unsupported suite is a configuration/deployment error; it does not trigger plaintext storage. App/CLI tells the user when decryption fails but avoids exposing a detailed oracle that distinguishes key material to a remote attacker.

Adoption sequence
-----------------

Before Core is a production dependency, publish an interface and a format document, select maintained libraries, write exact test vectors, build a provider-disabled variant, run fuzzing and interoperability tests, and obtain an independent protocol review. Mail and file components should each have adapter tests against the same interface. Provider upgrades require reproducible build artifacts, dependency review, migration notes, and compatibility tests against archived envelopes. No such interface or review currently exists; see the detailed proposed component specification in :doc:`../components/core`.
