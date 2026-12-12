Cancer IRC client
=================

Cancer is an independent keyboard-driven LAN chat application with Qt 6 UI and C networking core, not an IRC client. Its docs describe TCP, UDP multicast discovery, CLI, persistent identities, and libsodium ``crypto_box`` messages. The server routes remote ciphertext; session IDs are locators, not authentication. Static keys do not provide forward secrecy; fingerprint comparison out of band is recommended. No ASSES identity or encryption integration exists.

Current repository behavior
----------------------------

The Cancer repository README describes a keyboard-driven LAN chat application with a native Qt 6 Widgets interface and a C/POSIX networking core. The C core is designed not to depend on Qt. TCP networking uses non-blocking sockets and ``poll()``; UDP multicast advertises session IDs and ports. The desktop application can host a session on launch, and a standalone CLI supports hosting, connecting, discovery, help, and version commands. Its docs describe Insert, Normal, and Command modes, a command registry, participant management, host-side moderation, and persistent user identities.

The repository documents libsodium ``crypto_box`` messages encrypted separately for recipients. The server relays ciphertext for remote recipients but the host process can read messages addressed to its own participant. Its protocol uses length-prefixed TCP frames and a session ID as a locator, not authentication. User IDs fingerprint public keys, but the docs warn that a server can introduce a new unverified identity and recommend out-of-band fingerprint comparison. Static identity keys do not provide forward secrecy. These are facts about Cancer's documented implementation, not ASSES guarantees.

Ecosystem boundary
------------------

Cancer remains an independent project with its own build, command interface, protocol, identity store, license, and release process. ASSES may list or distribute information about Cancer, but should not silently replace its UI, network, or key lifecycle. No ASSES account login, remote mail identity, PGP key, or Scarf API is integrated. Cancer's existing session and key formats must not be reinterpreted as ASSES identities without an explicit migration and user-consent design.

If future integration is proposed, first decide whether the boundary is a launcher/deep link, a shared contact export, or a library/API. A contact export should include origin project, fingerprint algorithm/version, and verification state and should not assert that two same-named users are the same person. Shared key management would need to account for Cancer's static-key behavior and preserve compatibility for standalone users. An IRC capability would be additional work; Cancer is not currently documented as an IRC client.

Security and development
------------------------

The Cancer protocol exposes metadata such as session ID, participant identities, recipients, and timing to the server/network. Host moderation and IP/session bans are operational controls, not end-to-end security properties. A client compromise reveals its user's messages and keys. The project README points to its own protocol and architecture docs for limitations. Any ASSES integration should cite those documents and should not claim forward secrecy, server authentication, or anonymity that Cancer does not provide.

Testing should remain in Cancer's repository and follow its build instructions. Ecosystem adapters require independent version negotiation and failure isolation: if ASSES services are unavailable, Cancer's standalone LAN functions should continue to work. Integration scope, ownership, release coordination, and any IRC roadmap remain open and require maintainers' review.

