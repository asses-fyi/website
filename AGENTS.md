## Documentation-only scope

For work in this repository, modify files under `docs/` only. This restriction is strict: do not create, edit, move, rename, or delete files anywhere else in the repository. In particular, do not change application code, styles, assets, configuration, dependencies, generated output, or files in other repositories.

The only exception is when the user explicitly requests a change to a specific file outside `docs/`. That request authorizes only the named file and does not broaden the scope of any other change. The user explicitly requested this update to `AGENTS.md`; that exception applies only to this update.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
