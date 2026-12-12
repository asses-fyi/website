Component specifications
========================

This section assigns provisional responsibilities to the named ASSES components. These specifications are a proposed reference architecture, not implemented APIs. The top-level repositories are independent; their presence does not imply that the interfaces below exist.

The dependency direction is intentionally narrow: user interfaces call application services; Mail asks Alias for a route; Mail and file workflows ask Core for cryptographic operations; Breach calls external intelligence adapters with policy-limited identifiers. Deploy supplies configuration and operational controls. No component should read another component's database directly.

.. toctree::
   :maxdepth: 1

   core
   mail
   alias
   breach
   cli
   app
   deploy

The initial implementation sequence should validate each contract with a fake provider or local adapter before connecting services. Data ownership, errors, authorization, retries, and versioning must be specified before an interface is treated as stable.
