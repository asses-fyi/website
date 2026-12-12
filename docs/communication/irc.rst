IRC communication
=================

IRC organizes text communication around networks, servers, channels, and nicknames. Clients connect, authenticate under network policy, join channels, and exchange messages. TLS protects a connection hop; account authentication and channel permissions depend on the network. Nicknames do not necessarily identify verified people. ASSES identity mapping or IRC encryption has not been implemented or selected.

Client responsibilities
------------------------

A future ASSES IRC client would maintain a connection state machine: resolve the network's configured server, connect using TLS with certificate and hostname validation, negotiate IRC capabilities and registration, authenticate only through a supported mechanism, process server numerics, join authorized channels, send bounded messages, and reconnect with backoff. IRC protocol messages have tags/prefix/command/parameters and are delimited by CRLF; the parser must handle a trailing parameter, server line limits, UTF-8 policy, and partial TCP reads. Do not implement parsing by splitting every line on spaces. The chosen IRC protocol specification and capability set must be documented before code is written.

Identity and channel state
--------------------------

Nicknames are network-scoped labels and can change or be reassigned; they are not cryptographic identity. Account services and SASL mechanisms are network-specific. The client should store the exact network, server, TLS policy, account authentication method, channel list, and identity-verification state separately. Channel modes and membership are server-authoritative. The client must distinguish a locally cached channel list from a current server-confirmed state.

Message encryption and ASSES integration
-----------------------------------------

IRC server TLS protects one connection hop between the client and server; the server can ordinarily see channel messages. PGP or another end-to-end system would need a compatible recipient-key discovery, message framing, key verification, replay handling, and multi-recipient story. Nickname-to-key binding is unsafe without an authenticated mechanism. A future integration could let users select an ASSES key for a contact, but must remain opt-in and interoperate with ordinary IRC users. No shared ASSES identity or IRC encryption protocol exists.

Cancer is documented today as a LAN chat program, not an IRC client. Incorporating Cancer into the wider ecosystem does not imply that it has IRC transport or that ASSES Core can use its keys. A future IRC capability would need a separate architecture, UI, and threat review while Cancer retains its independent repository and release process.

Tests should use a local mock IRC server and include fragmented lines, malformed tags, TLS name mismatch, expired certificates, authentication rejection, nickname collision, reconnect, channel mode changes, oversized messages, and server disconnect. Network-specific authentication support, auto-join privacy, message retention, key discovery, and transport library remain unresolved.

The current Cancer project boundary is described in :doc:`cancer`; no ASSES-wide identity or Core API is shared with it.

