Key management
==============

Key management includes creation, protection, use, rotation, backup, revocation, and recovery. Public keys may be shared; private and derived keys need protection suited to the threat model. Password-based protection needs a standard KDF and unique salts. Recovery can add trusted parties or copies. Formats, hardware support, synchronization, and recovery are unresolved; a Core API does not yet exist.

Key hierarchy proposal
----------------------

Use separate keys for separate purposes. A mailbox storage key, file-recipient encryption key, OpenPGP encryption key, signing key, and any provider/service key should have different identifiers and explicit usage constraints. Reusing one private key across protocols makes revocation and incident scope unclear. Key records need opaque key ID, purpose, public key or format reference, creation time, state, predecessor/successor relation, and supported algorithms. Private key bytes do not belong in a generic account database.

A potential storage design uses an account-controlled root key to protect purpose-specific private keys locally. If password protection is selected, a password hashing/KDF function derives a wrapping key from a password and random salt using stored, versioned parameters; the output protects key material with authenticated encryption. Argon2id is a candidate described by RFC 9106, but time and memory settings must be measured on supported devices, bounded on input, and upgraded over time. A KDF does not make a weak password unguessable or create a recovery path.

Lifecycle states and operations
-------------------------------

A key progresses through generated, active, retiring, revoked, and destroyed states. Generation uses a reviewed provider and OS randomness. Publication binds a public key to the authenticated account and displays a fingerprint or equivalent identity check. Rotation creates a new key, confirms the user has a recoverable copy, updates future encryption to the new public key, and retains the old private key only as long as required for historical ciphertext. Revocation blocks new encryptions and visibly marks the key; it cannot recall ciphertext already sent. Destruction should explain that backups or recipients may still hold copies.

For envelope-encrypted mailbox data, rotating a recipient key may require rewrapping every stored DEK. If the old private key is unavailable, the server cannot perform that migration because it does not hold plaintext key material. This is intentional but creates a recovery trade-off. A recovery mechanism that lets a server decrypt would change the threat model and must be disclosed as a separate trust relationship, not hidden as “backup.”

Backup and multi-device use
---------------------------

A backup should be an encrypted, versioned export with a tested restore process and a clear statement of what account data it restores. Syncing an encrypted private key across devices still risks a weak unlock password and increases the number of endpoints with access. Hardware-backed keys can reduce extraction on supported systems but may complicate portability and recovery. No cloud escrow, recovery contact, key sync, or device enrollment mechanism has been selected.

Testing and policy
------------------

Test key type confusion, public-key substitution, wrong password, KDF profile upgrade, revoked keys, concurrent rotation, restore from backup, missing historic key, invalid serialization, and policy enforcing that Mail never receives a private key. Key discovery and trust, recovery, hardware support, password KDF profile, rotation cadence, archival retention, and key identifiers remain open. Integration with Core is proposed; no ASSES key service currently exists.

The Core operation boundary and Mail/App key separation are described in :doc:`../components/core` and :doc:`../components/app`.

