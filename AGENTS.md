# Repository instructions for AI coding agents

These mirror CLAUDE.md. If they ever differ, CLAUDE.md wins.

- Unofficial library. Never claim DGA affiliation, endorsement or certification. Never publish or push without the owner's approval.
- Employer-neutral: no private organisational code, data, identities or accounts.
- Never commit original `.fig` files. Export, organize, and maintain all reusable DGA artwork, icons, illustrations, and fonts within the project, subject to their licensing and redistribution permissions. Make these assets available for browsing, searching, previewing, and selection across the project.
- Assets live in `packages/assets` (manifest, licenses, exported files). Licensing decides what is committed: `packages/assets/licenses.json`. Restricted assets stay in the git-ignored `packages/assets/restricted/`. Never assume public availability in Figma grants redistribution rights.
- Update the library with `pnpm assets:sync`, verify it with `pnpm assets:check`. Never edit `manifest.json` by hand. Never change `licenses.json` without the owner's decision. Rules and how-to: docs/governance/dga-assets.md.
- The committed icon set has unverified licensing and blocks any public release. Do not remove that caveat from docs.
- Read docs/implementation-status.md first, then docs/architecture/component-standards.md and packages/styles/CONTRACT.md.
- Checks: `pnpm check`, `pnpm test:e2e`, `pnpm smoke:next`.
- No AI attribution in commits or files.
- Teach as you go: update docs/learning/react-for-experienced-engineers.md each milestone.
