Cryptographic architecture
==========================

Status and decision rule
------------------------

ASSES has no finalized cryptographic architecture. Use maintained implementations of standardized constructions; do not create ciphers, key exchanges, MACs, or ad hoc key formats. A primitive name is not a protocol specification: every use must define keys, parameters, nonce handling, context binding, encoding, failure behavior, and migration.

Proposed use separation
-----------------------

* **Randomness:** use the operating system CSPRNG through a maintained library. Random IDs and cryptographic keys need different domain-specific types even if both originate from that source.
* **General-purpose hash:** a candidate SHA-256 implementation supports checksums, content IDs, and standards that explicitly use it. It does not encrypt, authenticate a publisher by itself, or password-hash. SHA-256 is standardized in FIPS 180-4; Scarf currently documents a built-in SHA-256 implementation.
* **Password hashing:** use Argon2id under the parameter and encoding guidance in RFC 9106, calibrated to the weakest supported device and bounded on the verifier side. A password KDF is not a general-purpose file digest. Salts are public and unique; secret peppers, if considered, introduce key-storage operations.
* **Symmetric encryption:** authenticated encryption provides confidentiality and integrity for a payload. Scarf documents an optional libsodium XChaCha20-Poly1305 provider with a caller-supplied unique 24-byte nonce; that requirement cannot be omitted by a future caller. AES-GCM is another standardized candidate with strict nonce-use limits. ASSES has not selected either suite.
* **Public-key envelopes:** a reviewed hybrid scheme can encrypt a random data key for a recipient public key. HPKE (RFC 9180) is a candidate, not an established ASSES choice. It specifies KEM/KDF/AEAD composition but leaves application framing, replay policy, algorithm agreement, and key distribution to the embedding protocol; recipient compromise can expose historical ciphertexts.
* **Message interoperability:** OpenPGP (RFC 9580) is the current IETF OpenPGP message format standard and may be supported for external mail exchange. It is separate from ASSES storage encryption.
* **Signatures:** signing keys, identity verification, certificate/key discovery, revocation, and signature semantics must be designed. A valid signature proves a key operation, not a legal identity.

Envelope-encryption proposal
----------------------------

A proposed mailbox-storage design generates a fresh random DEK per message. Core uses an AEAD to encrypt a bounded payload and authenticates a context that binds format version, mailbox ID, message ID, and content type. Core then protects the DEK to the mailbox's versioned public storage key using a reviewed public-key envelope. Mail stores only the envelope and a small clear index. On retrieval, the client authenticates the envelope, verifies that the key ID is expected, unwraps the DEK locally, authenticates the payload, and only then exposes plaintext. A mailbox-key rotation can rewrap DEKs only if the old key is available; if not, historical mail may become unreadable.

This proposal must not be implemented by simply concatenating outputs from unrelated libraries. The exact suite, associated-data encoding, KDF context strings, key generation, recipient-key authenticity, and envelope parser require a written specification and interoperability review. The proposal does not provide forward secrecy against compromise of a long-lived recipient private key.

Key ownership and trust
-----------------------

Mail may use public encryption keys but must not receive mailbox private keys. App/CLI unlock and use private keys locally. Provider code must not log keys or plaintext and must report unsupported operations without fallback. Public keys need an authenticated binding to a mailbox account; otherwise an attacker can substitute a key and receive future messages. Key verification, rotation, revocation, recovery, multi-device synchronization, and hardware-backed storage are unresolved.

Validation and migration
------------------------

Before an algorithm is selected, compare maintained implementations, platform availability, side-channel properties, format support, audit status, and upgrade path. Test known-answer vectors, tampering, wrong-key, nonce reuse prevention, context mismatch, malformed input, maximum sizes, provider-disabled builds, cross-provider compatibility, and migration of stored envelopes. Algorithm agility means authenticated versioning and an explicit migration policy; trying decryption with a list of fallback algorithms is unsafe.

Primary references
------------------

* `RFC 9106, Argon2 <https://www.rfc-editor.org/rfc/rfc9106.html>`_ specifies Argon2 for password hashing and proof-of-work; ASSES still must select a profile and resource bounds.
* `RFC 9180, Hybrid Public Key Encryption <https://www.rfc-editor.org/rfc/rfc9180.html>`_ defines HPKE variants; the application must define framing, key authentication, replay behavior, and algorithm agreement.
* `RFC 9580, OpenPGP <https://www.rfc-editor.org/rfc/rfc9580.html>`_ specifies the current OpenPGP message format and interoperable packet behavior.
* `FIPS 180-4, Secure Hash Standard <https://csrc.nist.gov/pubs/fips/180-4/upd1/final>`_ specifies SHA-256 and related hash algorithms.
* `RFC 8439, ChaCha20 and Poly1305 <https://www.rfc-editor.org/rfc/rfc8439.html>`_ specifies the IETF ChaCha20-Poly1305 AEAD with a 96-bit nonce. It is not the same nonce/API contract as Scarf's documented XChaCha20-Poly1305 operation.

These references describe standards and constructions. They do not establish that ASSES selected or implemented them.
