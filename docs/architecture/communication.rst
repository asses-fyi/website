Component communication
=======================

Future interfaces should be versioned, authenticated, and explicit about secret ownership and errors. Transport, serialization, authorization, and local IPC are undecided. Minimize data crossing boundaries; keep secrets out of logs and command-line arguments. Cancer has its own C networking API, which is not an ASSES-wide integration contract.

Contract transport and lifecycle
---------------------------------

The logical calls are described in :doc:`interfaces`. A first implementation can use in-process Rust traits for local boundaries, then select an authenticated network protocol for services. The wire transport must include request IDs, deadlines, bounded payload sizes, explicit schema versions, caller identity, and cancellation semantics. Database access remains private to the owning component; direct shared-database reads bypass authorization and make migrations inseparable.

A service-to-service Mail→Alias request should carry the receiving domain ID, parsed envelope localpart, policy version, and a request ID. It should not include message body, subject, external headers, or mailbox private key. Alias returns a route decision with opaque IDs and a short validity/version field. Mail checks that version again before durable acceptance if the time window has elapsed. If Alias is unavailable, Mail returns a retryable SMTP failure instead of a catch-all default.

App/CLI requests are user-scoped. Account identity is established by an authentication layer; resource IDs supplied by the client are never authorization credentials. Mutations such as disabling an alias use idempotency keys and version preconditions so repeated clicks or network retries do not create duplicate state. Rate limits apply per account and per resource.

Security and interoperability
-----------------------------

Authenticate internal service connections and apply least-privilege service identities. TLS protects network hops but does not replace application authorization or end-to-end content encryption. Avoid credentials in URLs. Validate and bound every decoded structure; reject unknown major versions and unknown cryptographic suite IDs. Logs use request IDs and error categories, not bodies or full addresses.

Cancer's C networking core has a C-compatible callback/control API for its own LAN chat application. It is not an ASSES service contract. Scarf's C ABI is also independent and does not currently define an ASSES provider ABI. Any adapter must document ownership, error mapping, thread safety, secret-buffer lifetime, and version compatibility without making either project depend on ASSES.

