File encryption
===============

A workflow would select recipients or a password, create or derive key material, encrypt content, and produce a versioned package. Decryption must authenticate before plaintext is exposed. Output paths, overwrites, temporary files, and cleanup require explicit behavior. Streaming requires a reviewed chunk and nonce format. Sharing also needs trusted key delivery. This capability is not implemented.

Proposed file lifecycle
-----------------------

1. The user chooses a source file, output path, recipients or password, and whether visible filename/size metadata is acceptable. CLI/App show the exact recipient fingerprints or KDF profile before encryption.
2. The client streams source bytes through Core without loading an unbounded file into memory. Core computes the selected, versioned format and produces authenticated ciphertext. A format must define chunk ordering, per-chunk nonce derivation or state, authenticated header fields, final-chunk handling, and truncation detection before streaming is implemented.
3. For public-key sharing, the format identifies recipients and protects a fresh content key using a reviewed public-key envelope. For password-based encryption, it derives a key with a reviewed password hashing/KDF scheme and records salt and parameters, with resource caps on decryption. These are different modes and should be visibly labeled.
4. The writer creates a temporary output with restrictive permissions, writes a complete header and ciphertext, flushes and closes it, then atomically renames only after successful completion. It refuses overwrite by default. On failure it removes the temporary artifact where possible and reports that secure deletion cannot be guaranteed on copy-on-write filesystems or SSDs.
5. Decryption parses and validates the whole header before expensive work, checks KDF parameter bounds and recipient identity, authenticates each block and final marker, and writes plaintext to a protected temporary file. It must not release unauthenticated partial plaintext as a valid final file.
6. The client verifies output path, permissions, and integrity result, then reports success only after all authenticated data has been processed.

Key and sharing behavior
------------------------

A public key encrypts to a recipient but does not identify that recipient; the user must verify the key binding. A sender may include a signature when authenticity is required, using a distinct signing key and a defined identity trust model. A shared file can leak filename, size, recipient count, creation time, and file access patterns unless the format hides or pads them. Sharing a decryption key over the same public link as the file defeats confidentiality. ASSES should not invent a password exchange or link-sharing protocol; use an established format and authenticated channel.

File encryption depends on Core for library-backed cryptography, Key Management for key lifecycle, Formats for serialization, and CLI/App for consent and safe output handling. Mail may transport an encrypted artifact but is not itself the file format. Hashing may provide an out-of-band checksum, but a checksum does not authenticate a sender unless protected by a signature or trusted channel.

Required tests and open decisions
----------------------------------

Test empty and large files, multi-chunk boundaries, truncation, reordering, bit flips, wrong recipient, wrong password, KDF resource exhaustion, malformed header lengths, output overwrite, disk-full, interrupted writes, duplicate filenames, and cross-platform interoperability. Fuzz the header parser before decryption. Decide format/library, maximum file and chunk size, recipient limits, metadata policy, password profile, signing, recovery, and whether streaming is in the first implementation. This capability is not implemented.


Format selection trade-offs\n---------------------------\n\nFor an initial implementation, prefer a mature format that already defines recipient handling and failure behavior instead of inventing a container. OpenPGP may align with existing user keys and messaging workflows, while a simpler file-focused format such as age may reduce exposed options; neither choice has been approved. Compare multi-recipient support, streaming, encrypted filename behavior, key discovery, password mode, signature support, independent implementations, and long-term maintenance. A wrapper around a standard must not alter ciphertext semantics or silently strip authentication metadata.\n\nIf a custom ASSES envelope is ultimately required to support the product's exact key workflow, publish the binary grammar and test vectors before shipping. Define how an older version is decrypted, how the sender identifies a recipient, how a key is rotated, and whether the format exposes recipient key IDs. Unknown format versions fail without attempting heuristic parsing. A library's successful decryption proves authenticity only under the key and context used; it does not prove who sent the file.\n\nSharing a file through an ASSES service is a separate feature from creating a ciphertext. The storage service should receive only the encrypted artifact, enforce owner authorization, avoid indexing plaintext filename, and apply retention to abandoned uploads. A download URL should be unguessable and revocable but should not be treated as a decryption key. If link possession grants access to the ciphertext, the user still needs a separate secure key-delivery channel. Access logs reveal who downloaded and when. No upload service or sharing protocol currently exists.\nEOF
cat >> website/docs/encryption/key-management.rst <<'EOF'

Revocation and historical data\n------------------------------\n\nRevocation prevents future use only after every relevant service and client learns about it. Mail must stop encrypting new messages to a revoked public key; clients must warn if a fetched envelope references an unexpected key version. An offline client may have stale key state, so key-directory updates need authenticated versioning and a defined expiry. Revocation cannot erase already delivered ciphertext or copies held by a correspondent.

A key rotation plan must distinguish mailbox-storage keys, file-recipient keys, OpenPGP keys, and signing keys. Re-encrypting historical mailbox data requires access to old private keys or a deliberately designed key-wrapping migration. If only the user holds the old key and it is lost, recovery may be impossible. If the service holds a recovery key, the service becomes able to decrypt or rewrap data and must be named as a trusted party. The product should state this trade-off before offering recovery.

Password-derived key files need a versioned KDF record, salt, resource parameters, and authenticated-encryption envelope. When a password changes, the system may rewrap the same random root key under a new derivation result; it should not assume that re-deriving a root key from the new password will decrypt old data. Password resets that do not know the old password require an independent recovery mechanism and may not recover protected key material.

Review and operational testing\n------------------------------
\nTest public-key substitution, revoked-key caching, stale devices, key import/export, backup restoration, wrong unlock password, KDF parameter downgrade/upgrade, concurrent rotation, and incomplete rewrap. A device enrollment flow must authenticate the new device and show what key material it receives. Every export should be user-initiated, encrypted, versioned, and clearly named; a plaintext private-key export must not be silently produced. These lifecycle requirements are part of Core and App/CLI design and are not implemented.

Core's proposed caller contract and key boundary are in :doc:`../components/core`; file-format selection remains in :doc:`formats`, and key lifecycle is in :doc:`key-management`.

