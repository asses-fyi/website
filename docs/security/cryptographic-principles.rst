Cryptographic principles
========================

Use maintained implementations of standardized constructions; do not invent ciphers. Specify key generation, nonce rules, authentication, errors, and version negotiation. Separate hashing, password hashing, derivation, encryption, and signatures by role. Authenticated encryption is appropriate for confidentiality and tamper detection. Key verification and lifecycle matter. Algorithm agility needs safe versioning and downgrade rules.

Review checklist for a proposed protocol
-----------------------------------------

A protocol proposal should identify its exact input/output byte encoding, supported version, key types and sizes, key-generation source, suite negotiation or fixed suite, nonce lifecycle, associated-data fields, authentication behavior, and handling of partial failures. It should explain how public keys become bound to users and what happens when a key expires or is revoked. State what metadata is visible and whether old ciphertext can be decrypted after key compromise. Cite the applicable standard and implementation documentation.

For authenticated encryption, encryption and decryption use the same reviewed AEAD interface and the complete authentication tag. Decryption returns plaintext only after successful tag validation. Nonce uniqueness is required according to the selected construction; random nonces are not automatically safe at arbitrary message volumes, and callers need a complete collision analysis or a nonce-management strategy specified by the protocol. Associated data can bind identifiers and versions but remains visible to anyone who sees the envelope unless separately encrypted.

Key derivation and passwords
----------------------------

HKDF is intended to derive context-separated keys from high-entropy input, not to slow password guessing. A password-based operation requires a dedicated password hashing function such as Argon2id with salt and calibrated resource parameters, followed by a defined use of the output. Never send a password to an external provider. Store derivation parameters with the artifact and cap maximum values before processing. Password reset cannot recover ciphertext encrypted under an unavailable password-derived key unless a separate key-recovery design exists.

Cryptographic review gates
--------------------------

Before merging a security-sensitive design, require independent review of the complete protocol and serialization, not only the chosen library call. Include negative test vectors, fuzzing, provider-disabled behavior, cross-language interoperability, failure timing review, memory lifecycle, migration strategy, dependency provenance, and a written record of residual risks. Benchmarks measure speed, not security. A passed test suite is not an audit. Current ASSES designs have not passed these gates.

