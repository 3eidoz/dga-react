# Release management

Nothing has been published. Every step from 9 onward needs the owner's explicit approval.

## Branching

Trunk based: `main` stays releasable; short `feature/*` and `fix/*` branches; `release/*` only if an old major needs patches. Conventional Commits.

## Process

1. Branch from main. 2. Implement. 3. `pnpm check`, `pnpm test:e2e`, `pnpm smoke:next`. 4. CI green.
2. Pull request review. 6. Add a changeset (introduce Changesets with the first release). 7. Version PR updates versions and CHANGELOG.
3. Review release notes. 9. Tag. 10. Publish from a protected GitHub environment with npm trusted publishing (OIDC), provenance, staged publish with 2FA approval; no long-lived tokens. How to bootstrap the first publish of a new package must be verified.
4. GitHub release with SBOM (`pnpm sbom` or `npm sbom`, to verify). 12. Deploy Storybook (GitHub Pages candidate). 13. Install the published packages in clean apps; `npm audit signatures`.
5. Rollback: never unpublish as a plan; `npm deprecate` the bad version, move the `latest` tag back, ship a patch.

## Versioning and deprecation

Semver covers TypeScript API, DOM and CSS contract and token names. Packages share one version. Deprecate for at least one minor with a migration note.
Alpha, beta and 1.0 gates are in ../roadmap.md. Pull request previews: evaluate once a public repository exists.
Not yet in CI: secret scanning, CodeQL, SBOM, license allowlist enforcement, visual regression, docs deployment.
