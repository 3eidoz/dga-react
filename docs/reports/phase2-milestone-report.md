# Phase 2 milestone report (2026-12-06)

Mashrabiya UI is unofficial and not affiliated with, endorsed by or certified by DGA. Everything below describes the repository state at `main` commit `d856ca0`, except the parts dated 2026-12-07, which describe `0feb2fb`. Nothing has been pushed or published, and no remote exists.

## Verdict

Phase 2 content is built. Phase 2 exit criteria are not met: the roadmap asks for the definition of done and a manual screen reader pass, and the manual pass has not happened. Every accessibility statement in this report is automated (axe-core) unless it says otherwise.

## What was built

| Area            | Delivered                                                                                                                        |
| --------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| Button          | secondary-solid, transparent, on-color, selected (toggle), start and end icons, icon-only, `destructive` on five styles          |
| Text Input      | filled-darker and filled-lighter, prefix, suffix, start icon                                                                     |
| Textarea        | filled appearances                                                                                                               |
| Dropdown Input  | single selection, filled appearances                                                                                             |
| Checkbox, Radio | with groups and validation messages                                                                                              |
| Link            | with the `safeUrl` sanitiser                                                                                                     |
| Alert           | white style, action row, stacked actions on narrow screens                                                                       |
| Tag             | static label, six tones, outline, rounded, three sizes                                                                           |
| Card            | default, `ExpandableCard`, `SelectableCard`                                                                                      |
| Accordion       | three sizes, flush, icon position                                                                                                |
| Breadcrumbs     | ordered list, current page, optional fold                                                                                        |
| Fix             | `useTabStop`: a quick second Tab could leave a radio group on the next radio in Chromium. The tab stop is now corrected on focus |

## Evidence

Run on the tree at `d856ca0`, macOS, Node 22.19.

| Check                 | Result                                                                                                                                                                                                         |
| --------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm check`          | passed: format, lint, typecheck, 127 unit tests, matrix in sync                                                                                                                                                |
| `pnpm test:e2e`       | 349 passed, 11 skipped, in Chromium, mobile Chrome, Firefox and WebKit; axe, direction and 320px reflow per story, in Arabic and English                                                                       |
| Known e2e line        | WebKit "Tab reaches a radio group with a disabled selected option" shows ✘ but is a declared `test.fail`: WebKit skips such a group, as it does for plain HTML radios                                          |
| `pnpm smoke:next`     | passed with React 19 (Next.js App Router consumer)                                                                                                                                                             |
| `pnpm licenses:check` | production licences limited to Apache-2.0, MIT and 0BSD                                                                                                                                                        |
| `pnpm audit --prod`   | no known vulnerabilities                                                                                                                                                                                       |
| `pnpm audit` (all)    | 8 findings, all development tooling: 1 critical and 2 high in cross-spawn (Windows batch files, through ESLint), 4 moderate, 1 low in glob and minimatch. The cross-spawn fix is available and not yet applied |

Not run: manual screen readers, visual regression against Figma, CI on GitHub (the workflow has never executed), Windows or real mobile devices.

## Defects the checks found during the phase

- Radio tab stop raced a `setTimeout`. Reproduced 36 of 40 runs failing before the fix and 0 of 40 after.
- Placeholder grey (4.34:1) failed AA on the filled-darker fill. Text Input had the same exposure, hidden because its stories showed no placeholder. A darker placeholder token now applies on that fill.
- The addon story overflowed a 320px container in Firefox and WebKit but not Chromium, because an input's default width set the field's minimum size.
- The disabled addon failed contrast in all browsers; it is no longer dimmed.
- Tag `on-color` on the brand green 600 fails AA at 12px. This is the Figma style itself, so it is documented and the story uses a dark background.

## Fixes after the report (2026-12-07)

Made while preparing the manual screen reader pass. The pass script is `docs/testing/screen-reader-pass-a.md` (`8a32f63`).

| Commit    | Fix                                                                                                                                                                                                                                                                                                                                                                                     |
| --------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `efc5dde` | Stories, so the pass can run every check. The phone label now carries "+966": the addon is hidden from screen readers by design, and the old label did not mention the country code. Two new stories, Button PendingOnPress and Alert LiveAlerts, exercise the pending announcement and alerts that appear after load; before them, neither could be tested.                            |
| `a96b6cb` | Text Input addon direction. In Arabic the "+966" addon showed as "966+", because text with no letters takes the page direction. The addon text is now wrapped in `bdi`, and the addon itself keeps the page direction so its divider stays next to the value. Found in a screenshot, not by the tests; an e2e check now compares where the plus and the 9 are drawn, in both languages. |
| `0feb2fb` | Alert focus after dismissal. Removing the focused close button dropped focus to the page, so screen readers restarted from the top. Focus now moves to the next focusable element after the alert, or the previous one, and only when focus was lost, so a consumer that moves focus in `onDismiss` keeps its choice.                                                                   |

Evidence at `0feb2fb`: `pnpm check` passed (132 unit tests), `pnpm test:e2e` 377 passed and 11 skipped, `pnpm smoke:next` passed with React 19, and `pnpm size` met every budget. Neither fix has been checked with a screen reader yet; checks TXT-6 and AL-4 in the pass script cover them.

## DGA alignment

The matrix holds 82 rows: 12 partially aligned (every implemented component), 69 not started, 1 blocked (Digital Stamp). No row is "aligned". Figma is the reference for final code, so where the website and Figma disagree the code follows Figma and the matrix records the deviation. Deviations per implemented row, from the matrix: Card 10, Button 7, Radio 6, Tags 6, Accordion 6, Breadcrumb 6, Text Input 5, Alert 5, Checkbox 5, Link 4, Dropdown 4, Textarea 3.

Readings that are not verified against Figma and are marked as such: text sizes where the export does not resolve a size per variant (Tag, Button Selected), the Alert white style's icon glyph colour, the 40rem breakpoint for stacked Alert actions, and the addon divider on Text Input. The filled input colours were unverified until the Textarea frame confirmed them (#f3f4f6, #fcfcfd).

## Performance

Measured with `pnpm size`, gzip, including dependencies. Proposed budgets are in `docs/roadmap.md` and are not enforced in CI.

| Import                                      | Size          | Against the 20 kB React Aria budget |
| ------------------------------------------- | ------------- | ----------------------------------- |
| Button, Link, Tag, Card, Alert, Breadcrumbs | 0.5 to 0.9 kB | native, within the 1.5 kB budget    |
| Accordion                                   | 2.2 kB        | within                              |
| Textarea, Text Input                        | 12.8, 13.0 kB | within                              |
| Checkbox                                    | 18.7 kB       | within                              |
| RadioGroup                                  | 20.5 kB       | marginally over                     |
| DropdownInput                               | 61.9 kB       | over by 3x; owner decision pending  |

`ExpandableCard`, `SelectableCard` and the Button destructive change were not in the size script's list when this report was written.

Correction, 2026-12-06: the Accordion row understates the cost. `Accordion` alone is 2.2 kB, but it holds no sections; a usable accordion needs `AccordionItem`, which is 15.8 kB. Once `pnpm size` measured every export, `ExpandableCard` came to 15.9 kB and `SelectableCard` to 18.8 kB, both within the 20 kB React Aria budget. The stylesheet (`styles/index.css`) is 10.5 kB gzip with 12 components in the matrix; the proposed budget is 25 kB at 60 components, so it is on a trajectory to exceed it and needs watching.

Update, 2026-12-07: the Alert focus fix took `Alert` from about 0.9 kB to 1.2 kB (1155 B gzip). Its budget in `scripts/size-budgets.json` went from 1000 to 1300 B, still under the 1.5 kB roadmap limit for native components.

## Decisions that need you

Answered 2026-12-07 (Phase 3 plan D1 to D3, recorded in `docs/implementation-status.md`): keep the toggle first; accept DropdownInput as its own tier of about 65 kB with no lighter build; run the manual screen reader pass before Phase 3 Wave 1.

1. `ExpandableCard` panel order. Figma draws the revealed panel above the toggle. The code puts the toggle first and the panel below, so reading and Tab order match what a sighted user sees. Keep it, or follow Figma.
2. The DropdownInput size budget: accept 62 kB, set a higher budget, or plan a lighter implementation.
3. Whether the manual screen reader pass can be scheduled before Phase 3 builds on these components.

## Open items

- ~~Apply the cross-spawn update.~~ Done 2026-12-07: 7.1.2 in the lockfile; the glob and minimatch moderates followed through two overrides in `pnpm-workspace.yaml`. The last low finding (minimatch through ESLint) was fixed on 2026-12-08 with minimatch 11.0.10 in the lockfile, after its release cleared the quarantine; `pnpm audit` now reports no known vulnerabilities.
- The DGA permission request is drafted and not sent; the npm scope, GitHub name and trademark search are still open. These are in `docs/implementation-status.md`.
- Phase 1 gaps remain: Changesets, secret and code scanning, visual regression, and a first CI run on GitHub.
- Not built from the Figma variants listed in the matrix: Textarea read-only and character count, Dropdown multiple selection, search and icons, Text Input end icon, Tag removable (a separate DGA component), Card rating and tag slots in `SelectableCard`.

## React concepts covered

Rendering and composition, controlled and uncontrolled state, discriminated unions and `never` fields, server versus client components, context, refs and focus, React Aria collections and disclosure, CSS that reads state with `:has()`. Each milestone has a table, a pitfall and a numbered exercise in `docs/learning/react-for-experienced-engineers.md`; exercises 1 to 15 are open for review.

## Branch and commit status

`main` was fast-forwarded locally from `91a0216` to `d856ca0`, 23 commits, with no merge commit. The per-task feature branches (all linear, each cut from the previous one) were kept and not deleted. This report is on `docs/phase2-milestone-report`, uncommitted. Nothing was pushed.

## Next

Plan Phase 3 (navigation, shell, overlays, steps, date picker, upload, table) with the architect role before building, because overlays and the date picker raise focus management, portals and bundle size questions that Phase 2 mostly avoided.
