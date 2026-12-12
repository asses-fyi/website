Metadata minimization
=====================

Minimization could strip selected headers, limit log retention, and block remote trackers in a client. Headers also support routing, authentication, and abuse response, so removal must be field-specific. Relays can still observe envelope data, timing, and traffic volume. Content encryption does not hide all metadata. A policy and trusted boundary are not yet specified.

Processing policy
-----------------

Metadata is not one field. SMTP has a transport connection, peer IP, HELO/EHLO name, envelope sender, recipient list, queue time, and retry history. RFC 5322 headers include From, To, Cc, Subject, Date, Message-ID, Received, authentication results, and client-specific fields. MIME may reveal filenames, content types, language, and attachment sizes. A metadata policy must specify each field and why it is retained, transformed, or encrypted; “strip all headers” would break routing, authentication, threading, and abuse response.

The safe order is: capture bounded inbound transaction context; perform SPF/DKIM/DMARC and abuse evaluation on the received representation; record minimal results; parse MIME; remove or rewrite only explicitly selected headers; preserve the original signed message only if there is a documented need and it is encrypted; then encrypt the body and remaining private headers before persistence. DKIM signatures can fail after any covered header/body mutation. A modified message should not be represented as if the original signature still verified.

Remote tracking and user interface
----------------------------------

Tracking pixels and remote CSS are normally fetched by a mail client, not by SMTP. The client should block remote loads by default, proxy them only with explicit consent, and avoid sending cookies or a stable account identifier. HTML rendering should disable scripts, forms, navigation popups, file URLs, and active content. Plain-text alternatives should be preferred where available. Attachments should not be opened automatically. These client controls do not remove the sender's ability to observe delivery time or the fact that a message was opened if images are allowed.

Minimization ledger
-------------------

For each retained value, document purpose, owner, storage location, cleartext/encrypted status, access path, and TTL. Operational queue metadata may be clear inside the service but must use opaque IDs and short retention. IP addresses and rejected recipient strings are sensitive logs and need a separate TTL. Encrypted backups preserve ciphertext but still expose sizes and activity. Client-side encryption hides message content from the Mail operator only under correct key custody; it does not hide all SMTP or access metadata.

Test with messages containing duplicate headers, malformed MIME, signed messages, Bcc envelope recipients, remote images, long filenames, and malicious HTML. Assert that no remote fetch occurs without consent, that verification results are captured before transformations, and that logs contain neither body nor full private address. The exact redaction set, retention duration, authentication header policy, and client retrieval interface remain unresolved.

