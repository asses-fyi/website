Formats and interoperability
============================

Encrypted formats need versioning, algorithm and parameter identifiers, authenticated metadata, and safe rejection of malformed or unknown values. Evaluate established formats for implementations, streaming, metadata leakage, and compatibility. A specification must define nonce rules, associated data, recipients, chunk boundaries, and failure behavior. No ASSES file format is selected.

Container requirements
----------------------

A file envelope needs an unambiguous magic/version, bounded header length, format and suite identifier, recipient or password mode, KDF salt and bounded parameters where relevant, public-key encapsulation or wrapped key material, authenticated payload metadata, ciphertext framing, and a final authenticated completion marker. Encoding should be canonical and length-delimited so different implementations parse the same bytes. Unknown major versions and unknown cryptographic suites fail closed. Parser limits are applied before allocations or expensive KDF work.

For streaming formats, the specification must define chunk index, nonce derivation/state, associated data, maximum chunk size, empty-file representation, last-chunk signaling, truncation detection, and whether chunks can be independently authenticated or reordered. Nonce uniqueness is an invariant of the complete file, not a property the caller may forget. The format must define what happens after a process crash and whether resuming encryption is allowed; never resume with reused key/nonce state.

Metadata and interoperability
------------------------------

Public headers may reveal algorithm, recipient key IDs, number of recipients, salt, total size, and file format. This is often necessary for decryption but can reveal sharing relationships. Filename and MIME type should be optional metadata and authenticated if present. Compression before encryption can leak content length and can create decompression bombs; it should be excluded from an initial format unless its behavior is justified and bounded.

Candidate established formats should be evaluated against current implementations, streaming needs, recipient interoperability, algorithm agility, and threat model. OpenPGP is suitable for interoperable message/file workflows if the chosen profile and library agree; age is another candidate to evaluate for simple public-key file encryption. ASSES has selected neither. A new outer container may still require a specification even if it composes standardized primitives; that container itself needs review.

Conformance tests should define exact test vectors for each version, include binary files and non-ASCII filenames if supported, verify independent implementations, and test rejection of unknown versions, truncated headers, unsupported suites, excessive KDF cost, nonce-state corruption, tampered final chunks, and trailing data. No ASSES file format has been selected.

