Philosophy
==========

Privacy should follow from data handling and system boundaries, not from unsupported claims. ASSES proposes reducing identity linkage and persistent plaintext.

Use established protocols and maintained cryptographic libraries. Keep security-sensitive components small enough to describe and review. Label proposals as proposals until code, testing, review, and operational evidence support stronger claims.

Design consequences
-------------------

“Collect little” is an implementation constraint: the team should be able to name the minimum persisted fields for each operation, their access control, and deletion condition. Encryption cannot compensate for collecting unnecessary addresses, log data, or provider credentials. A data-flow review should precede any new table, metric, or external API call.

“Separate identities” means each public alias has a distinct purpose and revocation path, while acknowledging that domains, message content, timing, and operators can still correlate activity. It does not mean that aliases create anonymity or protect against endpoint compromise. “Use established cryptography” means selecting a complete, versioned protocol and maintained implementation, then testing interoperability and failure behavior; it does not mean combining familiar primitives ad hoc.

Design review questions
------------------------

For each proposal, reviewers should ask: Which asset is protected? Who observes input and output? What metadata remains? Who owns the decryption key? How does key loss affect old data? What occurs on provider or network failure? Can a retry duplicate a mutation? Can a malformed input exhaust memory or CPU? How is the feature disabled or revoked? What test demonstrates the claimed boundary? If these questions do not have answers, the design should state the open decision rather than presenting a security property as complete.

The project values independent components, but a boundary is useful only when contracts and trust assumptions are written. Independent repositories may have different languages and release cadences. Shared naming does not create a trusted computing base or shared key system. See :doc:`../architecture/ecosystem` and :doc:`../security/threat-model`.

