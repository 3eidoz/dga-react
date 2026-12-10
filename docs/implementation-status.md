# Implementation status (2026-12-03)

Architecture checkpoint passed on 2026-12-03.

## Done

Tokens, styles with contract, Button, TextInput, Textarea, Checkbox, Radio, DropdownInput, Tag, Card, Accordion, Breadcrumbs, Link, Alert, Tooltip, Modal, DropdownMenu, MashrabiyaProvider and the overlay layer tokens (Phase 3 Wave 1), Pagination, SkipLink, Footer, Tabs, TableOfContents, NavigationHeader, SecondNavigationHeader, NavigationDrawer and SlideoutMenu, plus the page shell story (Wave 2, code complete; manual screen reader pass C pending; ADR 0009 accepted 2026-12-08, DGA-NAV-002 Menu delivered by DropdownMenu), SearchBox and SearchBoxWithSuggestions (Phase 4 Wave 2; ADR 0015 accepted 2026-12-10 and revised: suggestions are a separate export; the combobox awaits the manual screen reader pass), Rating and RatingDisplay (Phase 4 Wave 2; ADR 0017 accepted 2026-12-10), Notification and Toast (Phase 4 Wave 1; ADR 0014 accepted 2026-12-10; Toast uses React Aria's unstable toast API and its alertdialog role awaits the manual screen reader pass), DatePicker and Table (Wave 4, started: single dates, Gregorian and Umm al-Qura, ADR 0010 accepted 2026-12-09; native table with sort and selection, ADR 0012 accepted 2026-12-10; manual screen reader pass E, in `docs/testing/screen-reader-pass-e.md`, pending), ProgressBar, ProgressIndicator, RadialStepper and FileUpload (Wave 3, code complete; ADR 0011 accepted 2026-12-09; manual screen reader pass D, in `docs/testing/screen-reader-pass-d.md`, pending), bilingual Storybook with Foundations pages (overview of all matrix rows, colour, typography, spacing and radius, elevation, icons; compared with the Figma Foundations file in `docs/compliance/figma-foundations-reading.md`), unit, SSR and browser tests, Next.js consumer test, initial CI definition (never run on GitHub; no remote exists).

Phase 3 review (2026-12-10): code complete, not closed; see `docs/reports/phase3-closeout.md` (no manual screen reader pass recorded, stylesheet cap about 1.3 kB from full, one flaky upload test with an unknown cause).

## Results on the development machine (macOS, Node 22.19)

Recorded in the milestone report and reproducible with the commands in README.md.

## Known gaps

No manual screen reader testing; no visual regression; component variants listed in the matrix are missing; placeholder icons; no Changesets, SBOM, secret or code scanning; no Arabic Storybook documentation prose.
Development dependency advisories on 2026-12-07: cross-spawn was updated from 7.0.6 to 7.1.2 through ESLint (lockfile only), which cleared the critical and both high findings. The four moderate glob and minimatch findings were fixed the same day with two overrides in `pnpm-workspace.yaml` (remove each once its parent allows the fixed version). The last low finding (GHSA-3924-r96c-gp9w, minimatch 11.0.9 through ESLint) was fixed on 2026-12-08 by updating the lockfile to minimatch 11.0.10 once it cleared the release quarantine; 11.0.11 was still inside it. `pnpm audit` reports no known vulnerabilities, in production or development dependencies.

## Decisions (owner, 2026-12-03)

| Topic                                 | Decision                                                                                                                                                                                                                                                                                      |
| ------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Direction                             | new project                                                                                                                                                                                                                                                                                   |
| Name                                  | neutral: Mashrabiya UI (ADR 0005); the repository and the local folder are both `mashrabiya-ui` (both renamed from `dga-react` on 2026-12-08)                                                                                                                                                 |
| DGA permission                        | draft prepared in governance/dga-permission-request.md, **not sent**                                                                                                                                                                                                                          |
| Input border deviation                | approved (ADR 0004)                                                                                                                                                                                                                                                                           |
| React 18.3, package name `components` | keep both                                                                                                                                                                                                                                                                                     |
| Publication (2026-12-08)              | `main` pushed to the public github.com/3eidoz/mashrabiya-ui (first named `dga-react`, renamed the same day) before the DGA permission request was sent; the licensing gate is overridden, not resolved. v0.1.0 is a GitHub pre-release with the three packages as tarballs; nothing is on npm |

## Decisions (owner, 2026-12-07, Phase 3 plan D1 to D3)

| Topic                         | Decision                                                                                                                         |
| ----------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| D1 ExpandableCard panel order | keep the toggle first and the panel below; the Figma deviation stays recorded in the matrix                                      |
| D2 DropdownInput size         | accept it: components built on React Aria Select sit in their own tier of about 65 kB gzip, ratcheted as today; no lighter build |
| D3 Screen reader pass         | manual pass on the Phase 2 components before Wave 1 starts                                                                       |

## Decisions (owner, 2026-12-08, Phase 3 plan D4 to D9)

| Topic             | Decision                                                                                      |
| ----------------- | --------------------------------------------------------------------------------------------- |
| D4 Phase 3 scope  | the proposed 18 components plus Skip Link; Wave 4 is the cut line                             |
| D5 Date API       | ISO `YYYY-MM-DD` Gregorian value; optional Hijri display; numerals follow the provider locale |
| D6 Provider       | optional                                                                                      |
| D7 Figma readings | local Figma exports are the reference; readings go in the matrix before each wave             |
| D8 Table          | native table with sort and selection                                                          |
| D9 Budgets        | per-component budgets as in plan section 5, confirmed once with real wrappers                 |

## Still open

Send the DGA request (the repository is already public); reserve the npm scope; trademark search; the manual screen reader pass (now a Wave 1 prerequisite, D3).

## Phase 2

See [the milestone report](reports/phase2-milestone-report.md) for evidence, open decisions and what is unverified.

Started 2026-12-03 (owner request). Done: Link with the `safeUrl` sanitiser, Textarea, Checkbox, Radio, Dropdown Input (single selection), Tag (static; removable tags are a separate DGA component, not built). Card (all three types: default, `ExpandableCard`, `SelectableCard`), Accordion, Breadcrumbs. Button variants: secondary-solid, transparent, on-color, selected and icons and the Destructive modifier. Text Input: filled appearances, prefix, suffix and start icon. Textarea and Dropdown: filled appearances. Alert: white style and action row. The Phase 2 list is complete; open items are in the matrix deviations.
