PGP integration
===============

OpenPGP enables interoperable message encryption and signatures. A client could support it alongside separate storage encryption. Key discovery, verification, expiry, revocation, and usable warnings are essential; a signature alone does not prove a real-world identity. Library choice is undecided. PGP is planned, not available, and does not replace storage encryption.

Message workflow and standards
-------------------------------

OpenPGP is a packet and message format, not simply “encrypt this email.” RFC 9580 defines interoperable OpenPGP message and key formats and obsoletes the older RFC 4880 format. ASSES should select a maintained implementation that supports the required RFC 9580 profile and test it against independent clients; the implementation choice is not settled. RFC 9580 is a format specification, not a cookbook for storage or user identity verification.

For an encrypted outbound message, the client must obtain the intended recipient public key through an explicit discovery process, verify its binding to the correspondent through a trust mechanism, and show key changes, expiry, revocation, and algorithm incompatibility. Core or an OpenPGP library encrypts the MIME content for the selected recipient key(s). Mail transports the resulting packet as a compatible MIME representation. The transport provider still sees envelope addresses, timing, sizes, and possibly outer headers. Subject confidentiality requires a profile that protects the subject or moves it into the encrypted MIME body; header encryption is not automatic.

For signed outbound content, the user selects a signing key and confirms the identity shown to the recipient. The client signs the exact canonicalized content according to the OpenPGP/MIME profile. A signature indicates possession of a key and integrity of signed bytes; it does not prove that a correspondent is a particular person. Signing an alias also does not prove that the service authorized that sender identity.

Inbound PGP and storage encryption
----------------------------------

If inbound mail is already OpenPGP-encrypted, Mail should preserve the encrypted packet as content. It may wrap the stored packet in a separate at-rest envelope so that a database thief cannot read the PGP ciphertext metadata, but the recipient still performs PGP decryption locally. If it is not PGP-encrypted, at-rest encryption can protect it from storage-only compromise but does not protect it from the sending MTA or the Mail process before encryption. These layers have different key owners and failure modes.

Key discovery and verification should not silently trust an unauthenticated keyserver result. Support fingerprint comparison, authenticated contact exchange, or another explicitly selected identity system. Key revocation and renewal must be surfaced. A user should be able to send unencrypted mail only through a clear, per-message choice and warning; silent downgrade is unacceptable.

Test matrix and open choices
-----------------------------

Test RFC 9580 vectors, OpenPGP/MIME interoperability across independent clients, wrong key, modified packet, missing secret key, expired/revoked key, multiple recipients, signed-only, encrypted-and-signed, long messages, attachment MIME, subject behavior, and unsupported algorithms. Decide RFC 9580 profile, library, key discovery, trust UI, private-key storage, multi-device behavior, header policy, and whether message transformations occur before or after PGP processing. No PGP functionality is currently available.

