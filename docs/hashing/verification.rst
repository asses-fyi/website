Verification workflows
======================

Hash the exact file bytes with the stated algorithm and compare against an expected digest obtained through a trusted path. A digest beside a compromised file may not establish authenticity. Signed manifests can bind a digest to a publisher. Encryption protects confidentiality; hashes support comparison. Authenticated encryption provides ciphertext tamper detection subject to format constraints.

Verification procedure
-----------------------

A file verification command should: (1) parse a bounded manifest or checksum line; (2) resolve its path without escaping an allowed directory; (3) identify the named algorithm and reject unknown identifiers; (4) stream the exact file bytes into the hash implementation; (5) compare equal-length digest bytes using an appropriate constant-time comparison when the value is secret or protocol-authenticating; and (6) report verified, mismatch, missing file, malformed manifest, unsupported algorithm, or I/O failure distinctly. A public checksum comparison is not secret, but consistent code paths reduce accidental protocol misuse.

A signed manifest binds filenames and digests to a signing key. Verification must first validate the signature against a key obtained from a trusted source and then verify each file. A key ID inside the same untrusted archive is only a lookup hint, not proof of trust. The UI should show signer fingerprint and algorithm, not merely a green “safe” mark. For encrypted artifacts, authenticate the encryption format first; a separately supplied hash can detect transfer mistakes but does not replace AEAD verification.

Manifest example
----------------

The following line is a conventional illustrative checksum shape, not an ASSES format::

   SHA256  4d967b...full-64-hex-digest...  release.tar

A real manifest must contain the complete digest and an unambiguous escaping convention for filenames with spaces, newlines, or leading marker characters. Never compare a truncated digest as if it were full verification. If the digest is copied from the same untrusted download page as the artifact, explain the limited trust it provides.

Operational and test requirements
----------------------------------

Hash large files incrementally without buffering the whole file. Handle file changes during verification: use a stable file descriptor and report I/O errors; if mutable file contents are a concern, compare metadata before/after or copy to a controlled staging file. Test known-answer vectors, empty file, large file, binary data, newline/encoding edge cases, malformed checksum lines, symlinks and path traversal, mismatch, unreadable file, and signed-manifest trust failures. Displayed digests should be copyable in full and identify the algorithm. Hashing does not encrypt or by itself authenticate a file.

