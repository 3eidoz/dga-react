# Solution architecture

```mermaid
flowchart TD
  A[DGA Platforms Code: Figma, site] -->|manual, reviewed translation| B[Foundation: tokens and styles]
  B --> C[React components: initial scope]
  B -.-> D[Vue or Angular: future]
  B -.-> E[Web Components: future]
  C --> F[Storybook, tests, CI]
  F --> G[Government and enterprise applications]
```

The arrow from DGA to the foundation is deliberately manual. Upstream changes are never applied automatically.

What other frameworks can reuse: tokens and CSS. Behaviour (keyboard, focus, ARIA) is React Aria and would be
reimplemented. The multi-framework claim is unproven until a second consumer exists.

## Stack (verified npm versions, 2026-12-03)

| Area          | Choice                                          | Why                                                             |
| ------------- | ----------------------------------------------- | --------------------------------------------------------------- |
| Node          | 24 LTS in CI, 22.14+ supported                  | local machine has 22.19                                         |
| pnpm          | 11.29.0                                         | 12.x cannot be launched by the Corepack bundled with Node 22.19 |
| TypeScript    | 6.0.3                                           | typescript-eslint 8.74 does not accept 7.0                      |
| React         | peers 18.3 and 19                               | enterprise applications still run 18                            |
| Behaviour     | React Aria Components 1.22.1                    | 1.23.0 was one day old                                          |
| Tokens        | Style Dictionary 5.8.0, DTCG format             |                                                                 |
| Library build | tsc only                                        | per-file output keeps "use client"; no bundler needed           |
| Storybook     | 10.6.9                                          | 11.0 was two days old                                           |
| Tests         | Vitest 5, Testing Library, axe-core, Playwright |                                                                 |
| Monorepo      | pnpm workspaces                                 | add Turborepo only if CI time justifies it                      |
| Releases      | Changesets, added with the first release        | not configured yet                                              |

Installs refuse packages younger than seven days.

## Deferred

Documentation website (Storybook is enough until about 20 components), docs app, playground, examples, `icons` and `utils` packages.
