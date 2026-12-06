# Implementation status (2026-12-03)

Architecture checkpoint passed on 2026-12-03.

## Done

Tokens, styles with contract, Button, TextInput, Textarea, Checkbox, Radio, DropdownInput, Tag, Card, Accordion, Breadcrumbs, Link, Alert, bilingual Storybook, unit, SSR and browser tests, Next.js consumer test, initial CI definition (never run on GitHub; no remote exists).

## Results on the development machine (macOS, Node 22.19)

Recorded in the milestone report and reproducible with the commands in README.md.

## Known gaps

No manual screen reader testing; no visual regression; component variants listed in the matrix are missing; placeholder icons; no Changesets, SBOM, secret or code scanning; no Arabic Storybook documentation prose.
Development dependency advisories on 2026-12-03: cross-spawn 7.0.6 through ESLint (critical, Windows batch files; fix 7.1.0 is inside the seven day quarantine, update after 2026-12-05) and three moderate glob or minimatch findings through Storybook. Production dependencies: none reported.

Test note: the Radio test "stays one tab stop after clearing and after form reset" is flaky in chromium (failed 1 of 4 on a clean commit on 2026-12-06, passes in isolation). Not yet investigated.

## Decisions (owner, 2026-12-03)

| Topic                                 | Decision                                                             |
| ------------------------------------- | -------------------------------------------------------------------- |
| Direction                             | new project                                                          |
| Name                                  | neutral: Mashrabiya UI (ADR 0005); local folder is still `dga-react` |
| DGA permission                        | draft prepared in governance/dga-permission-request.md, **not sent** |
| Input border deviation                | approved (ADR 0004)                                                  |
| React 18.3, package name `components` | keep both                                                            |

## Still open

Send the DGA request; reserve the npm scope and GitHub name; trademark search; manual screen reader pass.

## Phase 2

Started 2026-12-03 (owner request). Done: Link with the `safeUrl` sanitiser, Textarea, Checkbox, Radio, Dropdown Input (single selection), Tag (static; removable tags are a separate DGA component, not built). Card (default type only; expandable and selectable are not built), Accordion, Breadcrumbs. Button variants: secondary-solid, transparent, on-color, selected and icons (the Destructive modifier on other styles is not built). Remaining: the missing Input and Alert variants, the expandable and selectable Card types.
