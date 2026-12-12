Objectives
==========

ASSES intends to give people control over disclosed identities, minimize unnecessary metadata, provide reusable cryptographic capabilities, and allow independent clients to integrate through carefully scoped interfaces.

These are objectives, not achieved properties. Usability, recovery, abuse prevention, interoperability, and operations remain design requirements.

Success criteria by domain
--------------------------

For email, the first measurable design goal is not “private mail”; it is a bounded SMTP accept path that maps an address to an opaque mailbox, encrypts the accepted payload before durable body storage, and permits the owner to decrypt it on a client. Delivery failure, database outage, unsupported key, malformed MIME, duplicate retry, and wrong-key cases must be visible and must not cause plaintext fallback. Later objectives add independent aliases, parent destination rotation, reverse replies, and optional OpenPGP.

For files, the goal is a documented interoperable format with authenticated decryption, recipient or password workflows, and safe output handling. For hashing, users must be able to distinguish a transfer checksum from a trusted signature and from password verification. For exposure monitoring, the system must report provider coverage and query disclosure rather than imply a clean result. For communication, independently maintained projects remain usable on their own and integration is opt-in.

System-wide acceptance criteria
-------------------------------

Every network-facing parser has resource bounds and fuzz coverage. Every data type has an owner, retention rule, and authorization boundary. Every encryption format has test vectors and an independent implementation check. Every key lifecycle has a recovery and revocation story. Every API has authentication, authorization, idempotency, error semantics, and versioning. Every public status page distinguishes implemented code, proposed design, and unavailable service. These criteria can be reviewed at project milestones; they are not claims that they are met today.

Trade-offs
----------

Strong separation can make account recovery and multi-device use harder. More metadata minimization can weaken spam response and operational diagnostics. Catch-all convenience increases abuse surface. Server-side webmail improves access but can make client-side private-key protection harder to guarantee. Monitoring may reduce uncertainty while revealing queries to providers. Each feature should state the user benefit, data exposure, failure mode, and alternative before implementation.

