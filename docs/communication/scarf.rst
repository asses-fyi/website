Scarf cryptography framework
============================

Scarf (SCARLETT Cryptography Framework) is an independent low-level C11 foundation for future applications; SC1 is explicitly outside its repository. Current scope includes initialization, errors, secure-memory abstraction, opaque keys, provider registry, OS random generation, and built-in SHA-256. Optional libsodium provides Argon2id and XChaCha20-Poly1305; otherwise those operations report unsupported. XChaCha requires caller-supplied unique 24-byte nonces; Scarf does not implement SC1 chunk management. ASSES integration is only a possibility, not established.

Current scope from repository evidence
--------------------------------------

Scarf identifies itself as SCARLETT Cryptography Framework, a low-level C11 foundation for future applications. Its README explicitly says SC1 is outside the repository. The current public headers expose init/cleanup and version 0.1.0; stable error codes; secure-memory abstractions; opaque ``scarf_key`` objects; provider registration/dispatch; OS-backed random generation; SHA-256; Argon2id KDF; and XChaCha20-Poly1305 AEAD operations. The built-in C provider supplies SHA-256 and randomness. The libsodium provider supplies Argon2id and XChaCha20-Poly1305 only when libsodium is available.

The README specifies important limits: without libsodium those operations return ``SCARF_ERROR_UNSUPPORTED`` rather than using an insecure fallback; Argon2id accepts ``parallelism == 1`` because the library interface does not expose a parallelism parameter; callers supply a unique 24-byte XChaCha nonce; Scarf does not create or reuse that nonce and does not implement SC1 chunk management; authentication failure returns ``SCARF_ERROR_AUTHENTICATION_FAILED`` and clears destination plaintext. Assembly directories are integration boundaries, not implemented optimized primitives. These are the project's current documented API constraints.

Potential relationship to ASSES Core
-------------------------------------

Scarf could be evaluated as one provider or a dependency behind ASSES Core, but there is no established API compatibility, shared format, release dependency, or integration. The current headers do not document public-key encryption, HPKE, OpenPGP, signing, mailbox envelopes, file chunking, or a recipient key directory. Core cannot infer those capabilities from Scarf's AEAD or KDF functions. In particular, a caller-supplied nonce means the upper-level protocol must own uniqueness and lifecycle; a provider abstraction alone does not solve it.

A technical evaluation should map each required Core operation to an existing Scarf header and documented provider, record unsupported operations, and review key allocation, secure-memory guarantees on each target, error translation, ABI stability, thread safety, licensing, and test vectors. If a future adapter is built, keep it optional and preserve Scarf's standalone build. Scarf should not take a dependency on ASSES or inherit an ASSES-specific API merely to be considered part of the ecosystem.

Tests in Scarf's repository cover its own behavior; ASSES should add adapter conformance tests only if an integration is approved. Required cases include provider absent, duplicate provider registration, invalid key/nonce lengths, authentication failure clearing, repeated nonce rejection at the caller boundary, and cross-provider test vectors. Whether Scarf is used, wrapped, or not integrated at all remains an open decision.

