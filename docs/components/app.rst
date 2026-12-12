Application interface
=====================

App is the proposed graphical interface for account settings, mail retrieval, alias management, key workflows, and exposure notifications. The inspected ``app/`` repository contains no implementation. App must be treated as an untrusted client from the perspective of Mail, Alias, and Breach: every API call is independently authenticated and authorized server-side.

Client and server responsibilities
----------------------------------

A web interface can render encrypted mailbox records and ask the user to unlock a private key, but a browser-based key flow has a significant trust boundary: downloaded JavaScript can change between sessions and could exfiltrate plaintext or key material. If private keys are processed in the browser, the deployment/update path becomes part of the cryptographic trusted computing base. A native client or local helper can reduce some risks but introduces installation and update risks of its own. This decision must precede a security claim about client-side decryption.

App calls Mail to list and fetch encrypted envelopes, Alias to create/disable aliases and inspect routing state, Breach to read consented exposure observations, and Core through an approved local cryptographic interface. It does not connect directly to a provider or a service database. A server may return a ciphertext and opaque metadata; it must not return another user's records based on a client-supplied mailbox ID alone.

Message lifecycle
-----------------

1. The user authenticates using a selected account protocol; session tokens are short-lived, scoped, protected against cross-site request forgery where cookie-based, and revocable.
2. App fetches a page of mailbox metadata and encrypted envelopes from Mail. Pagination uses an opaque cursor rather than exposing sequential account IDs.
3. The client displays only the minimum clear metadata available. If the subject and sender are inside the encrypted payload, App must unlock and decrypt before showing them.
4. The user explicitly unlocks a private key. Key material is kept in memory only as long as necessary and is not placed in web storage, URL fragments, analytics, crash reports, or network requests.
5. Core verifies the envelope and returns plaintext only after authentication succeeds. On failure, the UI shows an error without rendering partial output.
6. On lock, logout, timeout, or tab suspension, the app discards its references to unlocked secrets and clears sensitive views. Browser memory clearing is best-effort and cannot erase screenshots, extensions, swap, or prior copies.

UI behavior and accessibility
-----------------------------

Alias creation should show the exact domain, localpart, routing destination, catch-all behavior, and disclosure scope before confirmation. Rotation should present a preview of affected mappings and an explicit recovery path. Breach findings must identify provider and time and distinguish unknown coverage from no match. Warnings must be actionable and not use color alone. Keyboard operation, screen-reader labels, reduced motion, and small viewport layouts are required.

Privacy and security tests
--------------------------

Test object-level authorization on every request, session expiry and revocation, CSRF and content security policy, XSS in hostile email HTML, remote image blocking, attachment download isolation, origin checks, API response redaction, key lock and logout, encrypted payload integrity failure, and notification consent. Do not load third-party analytics on decrypted message views. Decide whether App is static client code, server-rendered shell, or native application; specify trusted update delivery, key custody, offline behavior, recovery, API authentication, and accessibility review before implementation. No dashboard or webmail is currently operational.

Proposed API resources and authorization
----------------------------------------

A future API could expose conceptual resources such as ``GET /v1/mailboxes/{id}/messages?cursor=...``, ``GET /v1/messages/{id}/envelope``, ``POST /v1/aliases``, ``POST /v1/aliases/{id}:disable``, and ``GET /v1/exposures``. These are examples, not a published protocol. Every operation derives the account principal from a verified session, then checks ownership on the server. An opaque ID prevents guessing but does not replace authorization. Cursor contents should be signed or stored server-side and scoped to the principal and query.

Mutations include an idempotency key and, where state can race, an expected version. Error responses do not disclose whether another user's alias or message exists. Authentication token refresh and logout need revocation semantics. Cookie-based sessions need secure, httpOnly, sameSite settings and CSRF protection; bearer tokens must not be persisted in localStorage without an explicit threat analysis. Rate limits protect message downloads, alias creation, and monitoring lookups.

Client-side decryption is a high-impact architecture choice. A server-rendered or static web client still receives executable code from a deployment origin; an operator able to alter that code can capture a key after unlock. A native app reduces dependence on each page load but introduces signed-package and update trust. A browser extension or local helper has its own permission and update boundaries. The project must choose and describe this before asserting that a server cannot access plaintext.

Additional validation should inspect the browser network log in an isolated test to confirm that passwords, private key bytes, decrypted message bodies, and attachment contents are not sent to analytics or unrelated APIs. Test XSS payloads in every header and MIME field, content security policy, clipboard behavior, print/download paths, crash reporting, tab suspend, key lock timeout, and logout. An audit should evaluate accessible warning copy and whether the user can distinguish local decryption from server-provided plaintext.
