Hash algorithms
===============

General-purpose hashes such as SHA-256 support integrity and signature constructions. A checksum detects accidental corruption but may not resist substitution. A plain digest is authentic only when the expected digest arrives through a trusted channel or is signed. Password storage needs a salted, deliberately expensive password hashing function such as Argon2id, not a fast general-purpose hash. Parameters and migration remain undecided.

Selection rules
----------------

Use SHA-256 or another standardized hash only when a protocol needs a fixed-size general-purpose digest. SHA-256 is specified in NIST FIPS 180-4 and currently implemented by Scarf's built-in C provider. It is appropriate for a displayed checksum or an algorithm explicitly required by a format; it is not encryption, a password verifier, or an authenticity proof. Algorithm identifiers and digest length must accompany serialized checksums to avoid ambiguous interpretation.

For password verification and password-based key derivation, use a dedicated memory-hard password hashing scheme such as Argon2id, specified by RFC 9106. The verifier stores algorithm, version, salt, memory, time, and parallelism parameters with the derived verifier; those parameters are public. A login path parses them under strict upper bounds before allocating memory. After successful authentication, the verifier may be upgraded to current parameters. Do not hash passwords with SHA-256, even with a single salt, because general-purpose hashes are optimized for speed and enable high-rate guessing.

Checksums and attacker model
-----------------------------

A checksum detects accidental corruption only if the expected digest is obtained through an independent trusted source. An attacker who can replace both a file and its checksum can substitute both. Use a digital signature or authenticated channel when publisher authenticity matters. A keyed MAC requires a shared secret and has different distribution properties; do not publish it as a public checksum. Authenticated encryption already authenticates ciphertext under its key and must be verified before plaintext is released.

Algorithm agility needs a format version and explicit allowed set, plus a migration plan when a digest or password hash is retired. The consumer must not downgrade to an older algorithm because a new one fails. Test vectors, boundary lengths, streaming inputs, empty input, one-byte input, malformed encodings, version changes, and provider-disabled behavior are required. Exact checksum display format and password KDF profile are not selected.

