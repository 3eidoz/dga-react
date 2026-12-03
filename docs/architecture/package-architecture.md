# Package architecture

| Package    | Depends on                         | Public surface                            |
| ---------- | ---------------------------------- | ----------------------------------------- |
| tokens     | nothing                            | CSS variables, JS and d.ts, JSON          |
| styles     | tokens (build)                     | CSS files and CONTRACT.md                 |
| components | react-aria-components; React peers | root and per-component exports, ESM, d.ts |

`components` does not import CSS. Applications load `@mashrabiya-ui/styles` once.
Versioning: all packages move together, because CSS and markup form one contract.

## Roadmap packages (no folders until needed)

| Package                                        | Scope                                        |
| ---------------------------------------------- | -------------------------------------------- |
| icons                                          | initial only when an icon licence is settled |
| templates, cli, eslint-config, mcp, create-app | future                                       |
