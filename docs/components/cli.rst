Command-line client
===================

The CLI is a proposed operator and user interface over authenticated component APIs. It should not reimplement SMTP, alias policy, or cryptographic formats. The inspected ``cli/`` directory contains no implementation. A Rust implementation is a reasonable direction consistent with the earlier project description, but the language and command interface are not finalized.

Responsibilities and trust boundary
-----------------------------------

The CLI authenticates a user to a local or remote App/Mail API, displays status, requests alias and monitoring operations, transfers encrypted files, and invokes Core for local key operations. Secrets should be entered through a protected prompt or operating-system credential facility; passwords and private key material must not be accepted as ordinary command-line arguments because process lists, shell history, and crash reports may expose them. Standard input should be supported for automation only with an explicit warning about pipelines and logs.

The CLI should treat Core as the only cryptographic implementation boundary. It may pass public keys and encrypted envelopes; private keys remain in a platform key store or encrypted local key file unlocked by the user. The CLI must not print decrypted message bodies unless the user explicitly requests output and understands that terminals and shell redirection can persist it.

Proposed command shape
----------------------

The following command names are examples and not an existing interface::

   asses status
   asses alias list
   asses alias disable order-7q4
   asses breach list --alias order-7q4
   asses file encrypt report.pdf --recipient key:7c...
   asses file verify report.asses

Commands should have stable machine-readable output (for example JSON on an explicit ``--format json`` option) and human-readable output by default. JSON output must still redact secrets. Mutations should print the affected opaque ID and resulting state, not dump the full database record.

Configuration and failure behavior
----------------------------------

A user-scoped configuration file may store service endpoint, account identifier, default domain, and non-secret preferences. It must not store plaintext passwords or private keys. File permissions should be restrictive; configuration parsing must reject unknown security-critical settings rather than silently ignore them. Environment-variable overrides should be documented and redacted from diagnostics. Exact file format, config paths, and endpoint discovery remain unresolved.

Errors should identify whether a request failed locally, authentication expired, authorization denied, network unavailable, server rejected the operation, or a cryptographic operation failed. Retry only operations with defined idempotency semantics. Do not automatically retry alias creation, revocation, or file encryption in a way that creates duplicate records or overwrites output. Exit codes need a documented stable mapping for scripting.

Testing should cover argument parsing, config precedence, terminal secret prompts, output redaction, API timeout, TLS verification, expired credentials, idempotency, filenames with unusual bytes, output overwrite protection, and encrypted-file round trips using fixtures. The CLI has no current ASSES API to call and is not available.

Local key and file workflow details
-----------------------------------

A key unlock prompt should read from a terminal without echo when possible, reject input beyond a documented limit, and clear temporary buffers on return. If stdin is not a terminal, require an explicit option or file descriptor rather than silently reading an arbitrary pipeline. Never include secret values in shell commands, error strings, telemetry, or debug output. A process crash may still leave memory or terminal scrollback, so the CLI should document its limits.

File encryption should write to a temporary sibling file with restrictive permissions, refuse overwrite unless the user explicitly selects it, flush all output, and atomically rename after authenticated completion. A failed encryption removes the incomplete temporary file when possible and returns a nonzero exit status. Decryption writes to a temporary path and releases it only after every authentication check succeeds. Secure deletion is not promised on SSDs, snapshots, or copy-on-write filesystems.

Configuration precedence should be explicit: command-line non-secret flags, environment variables, then a per-user configuration file; credentials come from an OS key store or protected prompt, not from committed config. A proposed ``--format json`` mode must specify stable fields and error behavior. Diagnostic output redacts endpoint credentials, addresses, reverse tokens, and key paths. Exit codes should separate invalid input, authentication/authorization failure, unavailable dependency, cryptographic failure, and file I/O error so scripts can act without parsing English text.

Before release, test terminal/no-terminal behavior, Unicode paths, symlinks, disk full, overwrite race, permission preservation, interrupted transfers, output redaction, API retry idempotency, and a full encryption/decryption round trip using independent test keys. Exact config format, service discovery, API protocol, supported OS secret stores, and package signing remain open.
