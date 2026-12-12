Repositories
============

The workspace contains core, mail, alias, breach, cli, app, spec, deploy, website, Cancer, and Scarf. It is not a monorepo. Empty or unimplemented directories are future work only. Cancer and Scarf have independent implementation evidence. This redesign changes only website; it does not move code or imply integrations. Cross-project work needs explicit interface specifications.

Repository ownership map
-------------------------

The workspace has independent directories named ``core``, ``mail``, ``alias``, ``breach``, ``cli``, ``app``, ``spec``, ``deploy``, and ``website``, plus Cancer and Scarf. In the inspected workspace, many ASSES component directories are empty. Their names express planned boundaries, not compiled programs or stable APIs. The website repository contains this documentation and presentation layer. Cancer and Scarf are initialized independent repositories with their own source, build instructions, docs, and license files.

A proposed ownership map is: Core owns cryptographic wrapper/key contracts; Mail owns SMTP and encrypted message lifecycle; Alias owns address and reverse-route policy; Breach owns external exposure adapters and observations; CLI/App own user-facing workflows; Spec owns normative designs and decision records; Deploy owns infrastructure, secret delivery, DNS, and operational procedures; Website owns documentation publication. A future service may split or combine these tasks, but persistent data ownership should remain singular.

Cross-project change process
-----------------------------

An interface change should first be proposed in a specification or design record, with affected repositories, migration path, security assumptions, and compatibility window. Each repository then implements and releases its adapter independently. A shared version number should not imply lockstep deployment. A build failure or service outage in App must not corrupt Alias state; a missing Breach provider should not prevent mail delivery; a missing Scarf provider must not trigger a weak cryptographic fallback.

Only ``website/`` was in scope for this redesign. Cancer and Scarf were inspected for documentation and have not been modified. Future contributors should verify the active repository before running initialization, generator, or formatting tools, and should not convert the workspace into a monorepo without an explicit architectural decision. Empty repositories should stay untouched until their owners begin implementation.

