ASSES Core
==========

Purpose and scope
-----------------

Core is the proposed cryptographic and key-lifecycle boundary shared by Mail, file workflows, and eventually CLI and App. It should expose operations with typed inputs and results, not a general-purpose “secure” object. It must not own SMTP sockets, alias policy, application accounts, or persistent message storage. The existing ``core/`` directory has no implementation files in the inspected workspace; this page is a proposed design.

Responsibilities
----------------

Core would coordinate reviewed libraries for operating-system randomness, symmetric authenticated encryption, public-key recipient wrapping, password-based key derivation, hashing, and OpenPGP integration where a library boundary is needed. It would define how application code supplies algorithm identifiers and format versions, how keys are represented as opaque handles, how failures are reported, and which buffers are cleared. It must not claim that a primitive call alone creates a secure file or mail protocol.

A proposed Rust interface may use distinct types for ``PublicKey``, ``SecretKeyHandle``, ``KeyId``, ``AeadParameters``, ``CiphertextEnvelope``, and ``CryptoError``. The types should prevent accidental use of a public key where a private key is required and prevent logging secret bytes through derived debug formatting. These names are illustrative and not a committed API. Secret keys should not be serializable through generic application JSON.

Proposed operations and data flow
---------------------------------

1. A caller requests a key operation with a versioned purpose and a recipient key identifier.
2. Core validates lengths, algorithm identifiers, key state, and configured resource limits before calling a provider.
3. Encryption obtains unpredictable key material from the operating system through a maintained library, initializes a standard AEAD context, and authenticates explicit associated data.
4. Core returns ciphertext plus the exact format metadata needed by the caller. The caller persists or transports the result; Core does not silently choose a storage location.
5. Decryption validates the envelope before allocating, authenticates before returning plaintext, and returns no partial plaintext on failure.
6. Password-derived operations use a password hashing/KDF construction with stored parameters and a random salt. Core enforces upper bounds as well as recommended minimums to prevent attacker-controlled memory exhaustion.

For encrypted mailbox storage, a proposed envelope-encryption flow uses a fresh per-message data-encryption key (DEK) for message bytes and a recipient public-key mechanism to protect that DEK. The exact construction is unresolved. HPKE is a candidate standardized interface; RFC 9180 explicitly leaves framing, replay controls, and algorithm agreement to the application and does not give recipient-compromise forward secrecy. A design must choose a reviewed suite and define authenticated context before implementation. The ciphertext container should carry a version, suite identifier, encapsulated key, AEAD nonce or context state as required by the selected construction, and ciphertext/tag. Do not copy Scarf's XChaCha API assumptions into an HPKE envelope.

Dependencies and integration
----------------------------

Mail passes an owner-controlled public storage key and receives an encrypted envelope; it never receives the corresponding private key. The App or CLI unlocks a private key locally and asks Core to decrypt after user authorization. File encryption uses the same reviewed cryptographic boundary but its own file-format and recipient policy. Alias and Breach have no need to call primitive APIs directly.

Scarf is an independent C11 framework. Its current documented scope includes SHA-256, OS randomness, secure-memory abstractions, opaque keys, and optional libsodium Argon2id and XChaCha20-Poly1305. It does not document public-key encryption, HPKE, OpenPGP, message chunking, or an ASSES-compatible key format. Core may evaluate Scarf as a provider or dependency only after checking ABI, error, key-custody, nonce, memory, and licensing requirements. No integration currently exists.

Security and failure behavior
-----------------------------

Provider absence must return an explicit unsupported error, never a weaker fallback. Authentication failure must not reveal partially decrypted output. Invalid key identifiers, revoked keys, unsupported versions, resource-limit failures, and provider failures must remain distinguishable to the application without exposing secrets. Logs may include operation type, opaque request ID, and failure class, but not keys, plaintext, passwords, ciphertext when it is sensitive, or full addresses.

Core does not protect a compromised endpoint while a private key is unlocked. It cannot provide forward secrecy for archived ciphertext encrypted to a long-lived recipient key unless the protocol and key lifecycle specifically provide it. Hardware-backed storage, memory locking, crash dumps, zeroization guarantees across Rust/library boundaries, backup, rotation, and revocation need platform-specific design.

Testing and open decisions
--------------------------

Tests should include known-answer vectors for each provider, malformed and truncated envelopes, wrong-key and wrong-AAD failures, nonce lifecycle tests, provider-disabled behavior, key rotation and rewrap, resource caps, and cross-implementation interoperability. Fuzz parsers and envelope decoders independently. Compare the API with at least one independent implementation before freezing a format.

Unresolved decisions include the precise Rust crate boundary, selected libraries and versions, HPKE or another reviewed public-key envelope, AEAD suite, key serialization, password KDF profiles, hardware key support, secret backup/recovery, provider agility policy, and whether Scarf is evaluated at all. See :doc:`../architecture/cryptography` and :doc:`../encryption/key-management`.
