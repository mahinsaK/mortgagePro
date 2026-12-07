<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## MortgagePro implementation rules

- Show record statuses with `StatusBadge`; take colours from `--mp-*` tokens, not new hex classes.
- An infinite list seeded with a server page must also call `useServerPage`, or it shows old records after a change.
- Interactive table rows need a real button or link in the row for keyboard users.
- Ask before changing financial calculations, payment rules, deletion behaviour or permissions.
- See `docs/design-system.md` and `docs/redesign-validation.md`.
