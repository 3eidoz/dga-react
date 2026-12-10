# Phase 3 plan (2026-12-06)

Mashrabiya UI is unofficial and not affiliated with, endorsed by or certified by DGA. This is a plan, not a record of work done. Claims are labelled Verified (read in the repository or measured), Assumption or Open question.

**Revision 2026-12-06.** The original text was written without a shell, so every size was an estimate. The Wave 0 spike has since measured them (`docs/reports/phase3-wave0-spike-report.md`, script `scripts/spike-wave0.mjs`). Sections 2, 3, 4, 5, 7, 8 and 9 were updated with those numbers; text that changed is marked "Measured". Everything else is unchanged and was not re-verified.

## 1. Verdict and recommended shape

Phase 3 is feasible, but not as one block and not starting with components. Start with a short Wave 0 (spike, decisions, Figma readings), then build in four waves ordered by shared dependency: overlays first, navigation and shell second, steps and upload third, date picker and table last. Take 18 official rows plus one community extension (Skip Link) into Phase 3, and defer 22 official rows and the other 11 community extensions. Cut line: if time runs out, Table sorting and selection variants and Date Picker range selection go first.

Three things make this phase riskier than Phase 2. First, none of the 18 rows has a recorded Figma reading (Verified: every one has `designFidelity: "not assessed"` and `officialRef: null` in the matrix), and the author of this plan could not decode `.fig` files (the coordinator did decode the Wave 1 frames in the spike). Second, DropdownInput already costs 61.9 kB. Measured: most of that is a shared overlay core that later components reuse, so only Date Picker (51 kB), React Aria Table (29 kB) and React Aria DropZone (21 kB) add a large increment, and the last two have native alternatives (section 5). Third, the Phase 2 exit criterion (manual screen reader pass) is still open, and Phase 3 builds focus and overlay behaviour that only a screen reader pass can judge. I recommend scheduling that pass before Wave 1 starts on overlays, not after Phase 3.

Calendar time: the roadmap assumes 8 to 12 weeks. Phase 2 was assumed at 4 to 6 weeks and its report is dated three days after the status file says it started (Verified from `docs/implementation-status.md` and the milestone report). So coding speed is not the constraint. Review, manual testing, Figma reading and owner decisions are. I would keep 8 to 12 weeks as the planning figure and expect most of it to be spent on those, not on writing components.

## 2. Scope and build order

### Matrix check

I checked the facts supplied against `docs/compliance/dga-traceability-matrix.json`. They match: 82 rows, 12 Partially aligned, 1 Blocked (DGA-DSP-008 Digital Stamp), 69 Not started (40 official components, 17 official patterns, 12 community extensions). The list of 40 not-started components matches row for row. No difference found.

### In Phase 3 (18 official rows, 1 community)

| Group                     | Rows                                                                                                                              | Why in                                                                                                                  |
| ------------------------- | --------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| Overlays                  | FDB-004 Modal, FDB-005 Tooltip, ACT-003 Dropdown Menu                                                                             | Roadmap names overlays. The matrix files Modal and Tooltip under feedback, but they are overlays by behaviour.          |
| Navigation                | NAV-002 Menu, NAV-003 Pagination, NAV-004 Tabs, NAV-005 Slideout Menu                                                             | Roadmap names navigation.                                                                                               |
| Shell                     | SHL-001 Navigation Header, SHL-002 Navigation Drawer, SHL-003 Table of Contents, SHL-004 Second Navigation Header, SHL-005 Footer | Roadmap names shell.                                                                                                    |
| Steps                     | FRM-011 Progress Indicator (Steps), STS-003 Radial Stepper                                                                        | Roadmap names steps.                                                                                                    |
| Pulled in as a dependency | STS-002 Progress Bar                                                                                                              | Upload needs it for per-file progress. Without it Upload would invent its own.                                          |
| Date picker               | FRM-008                                                                                                                           | Roadmap.                                                                                                                |
| Upload                    | FRM-009                                                                                                                           | Roadmap.                                                                                                                |
| Table                     | DSP-011                                                                                                                           | Roadmap.                                                                                                                |
| Community, build now      | COM-010 Skip Link                                                                                                                 | Tiny, native, and the shell is not accessible without it. Label it a community extension in docs, matrix and Storybook. |

### Deferred (22 official rows)

| Rows                                                                                                                                                                                    | Deferred to         | Reason                                                                                                                                                                                                 |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| FDB-002 Notification, FDB-003 Notification Toast, FDB-006 Rating                                                                                                                        | Phase 4             | Roadmap puts feedback and rating in Phase 4. Phase 3 only reserves the toast layer and live region (ADR 0006).                                                                                         |
| FRM-012 Search Box, FRM-014 Filtration                                                                                                                                                  | Phase 4             | Roadmap puts search in Phase 4. They reuse the Popover and ListBox work from Wave 1.                                                                                                                   |
| STS-001 Loading, STS-004 Skeleton                                                                                                                                                       | Phase 4             | Not named in Phase 3. Neither blocks any Phase 3 row.                                                                                                                                                  |
| FRM-005 Switch, FRM-006 Number Input, FRM-010 Slider                                                                                                                                    | Backfill or Phase 4 | Not named in the roadmap. Switch and Number Input are small. Slider raises WCAG 2.5.7 (dragging alternative).                                                                                          |
| ACT-002 Floating Button, ACT-005 Chip                                                                                                                                                   | Phase 4             | Not named. Chip may overlap the removable Tag that Phase 2 left out; needs a Figma reading to decide.                                                                                                  |
| DSP-003 Carousel, DSP-004 List, DSP-005 Code Snippet, DSP-006 Quote, DSP-007 Divider, DSP-009 Avatar, DSP-010 Metric, DSP-012 Content Switcher, DSP-013 Charts, DSP-014 Structured List | Phase 4 or later    | Display components, not named in Phase 3. Carousel and Charts carry their own accessibility cost and should not be squeezed in. Content Switcher may share the Tabs decision (open question, no spec). |
| DSP-008 Digital Stamp                                                                                                                                                                   | Stays Blocked       | Blocked in the matrix.                                                                                                                                                                                 |
| 17 official patterns (PAT-001 to 017)                                                                                                                                                   | Phase 4 or later    | Templates that compose components. They need Phase 3 shell parts first.                                                                                                                                |

### Community extensions (specification unavailable)

Never present these as official. Matrix evidence: every COM row records "No standalone component found in the Figma library; would ship as a labelled community extension" (Verified for COM-002, 004, 009, 010; I read those rows only, the others I assume carry the same note).

| Row                                                            | Build in Phase 3?                             | Reason                                                                                                                                |
| -------------------------------------------------------------- | --------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| COM-010 Skip Link                                              | Yes                                           | Shell dependency. About 0.5 kB, native.                                                                                               |
| COM-009 Popover                                                | Internal primitive only, no public export yet | Wave 1 needs it for Menu, Tooltip and Date Picker. Promote to a labelled public export only if someone needs it standalone.           |
| COM-002 Combobox, COM-003 Multi-select                         | No                                            | They share ListBox and Popover with Dropdown, so the cost drops later. No spec. Search Box in Phase 4 is the likelier first consumer. |
| COM-004 Time Picker                                            | No                                            | Pulls in time zone questions (ADR 0010). Date Picker first.                                                                           |
| COM-001 Password Input, COM-005 Phone Input, COM-006 OTP Input | No                                            | Form conveniences with security and format questions (national formats are listed as open in the localization strategy).              |
| COM-007 Empty State, COM-008 Timeline                          | No                                            | Display, not blocking.                                                                                                                |
| COM-011 Language Switcher, COM-012 Accessibility Controls      | No                                            | Need product decisions (persistence, what is controlled). Leave a slot in the Navigation Header.                                      |

### Build order

Wave 0 first. Waves 1 to 4 are sequential in their dependencies; items inside a wave can overlap if the single maintainer has the capacity.

**Wave 0: spike and decisions (3 to 5 days, no components)**

0.1 Extend `scripts/size.mjs` to measure candidates before any component exists (section 5); done, see the spike report and `pnpm size`. 0.2 Record Figma frame readings in the matrix for every Wave 1 row, then each later wave before it starts. 0.3 Accept or revise ADR candidates 0006 to 0008; accepted 2026-12-08 (docs/adr). 0.4 Owner decisions D1 to D4 (section 8). 0.5 Schedule the manual screen reader pass on Phase 2 components (section 6). Revised by the owner on 2026-12-08: Wave 1 starts now and the pass runs alongside it, no longer before it (D3).

**Wave 1: overlay foundation (build first)**

1. Layer tokens and generic `msh-popover` base styles, applied to DropdownInput as an additional class so nothing breaks (ADR 0006).
2. Provider (locale, direction, portal container, optional) per ADR 0007.
3. Tooltip (FDB-005).
4. Modal (FDB-004), as a Dialog with a modal overlay.
5. Dropdown Menu (ACT-003), then NAV-002 Menu once the open question on its meaning is answered.

Reason: every later wave depends on this. Navigation Drawer and Slideout Menu are Modals with different placement, Date Picker is a Popover plus Dialog, and the header menus are Menus. It is also where the shared overlay core is paid, which the spike measured at about 28 kB; Tooltip, Modal and Menu then add 1.8, 2.7 and 5.4 kB over DropdownInput. Doing the highest accessibility risk first means problems surface while little depends on them.

**Wave 2: navigation and shell**

6. Skip Link (COM-010), Footer (SHL-005), Pagination (NAV-003): native, server components.
7. Tabs (NAV-004).
8. Table of Contents (SHL-003): native links; a small client island for scroll spy.
9. Navigation Header (SHL-001) and Second Navigation Header (SHL-004).
10. Navigation Drawer (SHL-002) and Slideout Menu (NAV-005), built on the Wave 1 Modal.
11. A full-page "shell" story that proves the landmark model (ADR 0009).

Reason: Header needs Menu and Drawer needs Modal, so they come after Wave 1. Pagination is here rather than with Table because it is useful alone and Table consumes it.

**Wave 3: status, steps and upload**

12. Progress Bar (STS-002), Progress Indicator (FRM-011), Radial Stepper (STS-003): native-first, mostly server.
13. File Upload (FRM-009), consuming Progress Bar, Button, Alert and the field messages.

Reason: Progress Bar before Upload. Cheap items here give the maintainer a buffer while Wave 2 reviews are pending.

**Wave 4: data-heavy**

14. Date Picker (FRM-008): field, calendar, popover. Needs ADR 0010 accepted, Wave 1 Popover and Dialog, and the provider.
15. Table (DSP-011): native table, sort headers, selection, Pagination integration (ADR 0012).

Reason: highest bundle and design uncertainty, and each depends on the earlier waves. Putting them last means the cut line costs the least.

## 3. Per component or group

Dependencies come from `packages/components/package.json`: the only runtime dependency is `react-aria-components` at `~1.22.1`, and React 18.3 or 19 are peers (Verified).

**New dependencies.** RAC 1.22.1 already depends on `@internationalized/date ^3.12.4`, `react-aria 3.53.1`, `react-stately 3.51.0` and `@internationalized/string` (Verified in its `package.json` in `node_modules`). So no new package is needed for the date picker, the calendar, Dialog, Menu, Tabs, Tooltip, Table or file handling. Two caveats. (a) Measured: `@internationalized/date` is not a direct dependency of `@mashrabiya-ui/components` and pnpm resolves strictly, so our own code cannot import it today. Any code of ours that parses an ISO string, creates a calendar or formats a date needs it declared in `packages/components/package.json`, even with a string based API (ADR 0010). Use the same caret range React Aria uses. (b) Whether Toast is stable in 1.22.1 is still unverified; Toast is Phase 4 anyway.

| Component                        | Base                                                                                                                                                                          | Client or server                                                  | Main accessibility risk                                                                                                           | Test types and why                                                                                                          |
| -------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| Overlay base, Provider           | RAC `Popover`, `OverlayArrow`; our Provider wrapping `I18nProvider`                                                                                                           | Client                                                            | Theme variables and `dir` not reaching portalled content; wrong locale for RAC's built-in strings                                 | Unit for provider defaults; browser e2e for portal direction and theme; SSR for the provider (it must render on the server) |
| Tooltip                          | RAC `TooltipTrigger`, `Tooltip`                                                                                                                                               | Client                                                            | Hover-only content (WCAG 1.4.13: dismissible, hoverable, persistent); tooltip on non-focusable elements; tooltip as the only name | Browser e2e for Esc, focus and hover; axe; unit for `aria-describedby` wiring                                               |
| Modal                            | RAC `Modal`, `Dialog`, `DialogTrigger`, `Heading`                                                                                                                             | Client                                                            | Focus trap, focus return when the trigger unmounts, background hiding, scroll lock on iOS, missing accessible name                | Browser e2e for all of these in 4 profiles; unit for name enforcement in types; axe with the dialog open                    |
| Dropdown Menu, Menu              | RAC `MenuTrigger`, `Menu`, `MenuItem`                                                                                                                                         | Client                                                            | Menu role misused for site navigation; typeahead with Arabic text; submenu direction in RTL                                       | Browser e2e keyboard (arrows mirror in RTL), unit for item props; axe                                                       |
| Tabs                             | RAC `Tabs`, `TabList`, `Tab`, `TabPanel`                                                                                                                                      | Client                                                            | Arrow direction in RTL, panels without focusable content need `tabindex`                                                          | Browser e2e in `ar` and `en` for arrow direction; unit; SSR with an initial selection                                       |
| Pagination                       | Native `nav`, `ol`, links or buttons                                                                                                                                          | Server for link mode; client only if a button mode takes handlers | Current page marker (`aria-current="page"`), unique `nav` label, disabled previous or next that vanish from tab order             | Unit and SSR; axe in e2e                                                                                                    |
| Skip Link                        | Native `a`                                                                                                                                                                    | Server                                                            | Target `main` not focusable, so focus does not move in some browsers; obscured by sticky header (WCAG 2.4.11)                     | Browser e2e: first Tab stop, activation moves focus, target visible                                                         |
| Footer                           | Native `footer`, `nav`, lists                                                                                                                                                 | Server                                                            | Landmark duplication, link lists without labels                                                                                   | SSR, unit for landmark labels, axe                                                                                          |
| Navigation Header, Second Header | Native `header`, `nav`; mobile toggle uses RAC `Disclosure` or a button plus Drawer                                                                                           | Mostly server; client for the toggle                              | Sticky header hides focused elements (WCAG 2.4.11); banner landmark only when top level                                           | Browser e2e for focus not obscured at 320px and zoom; shell story axe (landmarks)                                           |
| Navigation Drawer, Slideout Menu | RAC `Modal` and `Dialog`, `nav` inside                                                                                                                                        | Client                                                            | Dialog versus `nav` naming; focus return to the menu button; slide direction mirrored in RTL                                      | Browser e2e: focus, Esc, RTL placement, reduced motion                                                                      |
| Table of Contents                | Native `nav`, `ol`, anchors                                                                                                                                                   | Server; small client part for scroll spy                          | `aria-current` flicker announced repeatedly; target headings obscured by sticky header                                            | Unit for the active item logic; browser e2e for scroll spy; SSR for the static version                                      |
| Progress Bar                     | Native `progress` or RAC `ProgressBar`                                                                                                                                        | Server if native                                                  | Indeterminate state without a text alternative; name required                                                                     | Unit and SSR; axe                                                                                                           |
| Progress Indicator (Steps)       | Native `ol` with `aria-current="step"`                                                                                                                                        | Server                                                            | Status conveyed by colour or icon only; step names need text                                                                      | Unit, SSR, axe in both locales, forced colours                                                                              |
| Radial Stepper                   | Native `svg` plus text, or `progress`                                                                                                                                         | Server                                                            | Text alternative for the circle; contrast of the arc (WCAG 1.4.11)                                                                | Unit, SSR, axe                                                                                                              |
| File Upload                      | Native `input type="file"` through RAC `FileTrigger`; drop zone with native drop events (Measured: RAC `DropZone` adds 20.6 kB over DropdownInput, `FileTrigger` only 0.5 kB) | Client                                                            | Drag and drop as the only path (WCAG 2.5.7); status of added and removed files not announced; bidi file names                     | Unit for list and errors; browser e2e with `setInputFiles` and drop events; axe; manual screen reader                       |
| Date Picker                      | RAC `DatePicker`, `DateField`, `Calendar`, `Popover`, `Dialog`                                                                                                                | Client                                                            | Calendar grid in Hijri, mixed numerals, keyboard in RTL, announcements of selected date in Arabic                                 | Unit for value conversion; browser e2e for keyboard and both calendars; SSR hydration test; manual screen reader (required) |
| Table                            | Native `table` first (static), client sort header and selection                                                                                                               | Server for the table; client island for interactive parts         | Sortable headers without `aria-sort`; scroll container not focusable; selection announcements                                     | Unit, SSR, axe including `scrollable-region-focusable`; browser e2e for sort and selection; manual screen reader            |

Notes behind the choices:

- Native first applies to Pagination, Footer, Skip Link, Steps, Table of Contents, Progress and the static Table. These stay server components by omitting `"use client"` (component standards).
- I do not recommend RAC `Table` (a `grid` role with cell level keyboard navigation) for Phase 3 unless the Figma frame shows column resizing or cell navigation. See ADR 0012.
- RAC components carry their own translated strings (for example calendar and dismiss labels). That conflicts with the project rule of no built-in user-facing strings, and RAC picks the locale from the browser unless an `I18nProvider` says otherwise (the localization strategy already notes this). Measured: the strings are not a size problem (all 34 locales are 45 kB unminified in DropdownInput but only 2.2 kB gzip, 3.6%). Which strings appear in which components, and whether a prop overrides them, is still an Assumption: it needs a render check of each RAC component under `lang="ar"` with an English browser before the first overlay ships. See ADR 0007.

## 4. Architecture decisions (ADR candidates)

Numbered from 0006, since 0001 to 0005 exist. Existing ADRs are short; these are fuller because they are proposals. 0006 to 0009 were accepted on 2026-12-08 and live in docs/adr; 0010 to 0012 are still proposed.

### ADR 0006 candidate: overlay and portal strategy

**Context.** DropdownInput already renders its popover at the end of the document (CONTRACT.md: "variables overridden on a subtree do not reach the popover; theme it at the root"). Modal, Menu, Tooltip, Drawer and Date Picker will do the same. There are no `z-index` values or layer tokens anywhere under `packages` (Verified by search). Reduced motion and forced colours CSS exists in 11 style files (Verified by count) but no test covers it (Verified: accessibility strategy says not tested).

**Decision (proposed).**

1. Mount overlays in `document.body` by default. Components work with no setup.
2. Add an optional provider (ADR 0007) that supplies a portal container carrying `dir`, `lang` and the theme class, so subtree theming and a `dir="rtl"` region inside an LTR page reach overlays. Measured: React Aria Components 1.22.1 exposes `UNSTABLE_portalContainer?: Element` on `Modal`, `Tooltip` and `Popover`, and `react-aria` exports a `PortalProvider`. Both are marked unstable, so keep their use in the one provider file.
3. Layer tokens in the tokens package, in this order from low to high: sticky (header), drawer and modal, popover (must sit above a modal, because a date picker opens inside one), tooltip, toast (reserved for Phase 4). Exact values to be chosen in Wave 0.
4. Generic classes `msh-popover` and `msh-listbox` added alongside the existing `msh-dropdown__popover` and `msh-dropdown__list`, so no contract class is renamed.
5. Focus: RAC restores focus to the trigger on close; where the trigger unmounts, the component takes a documented fallback (see ADR 0008).
6. Background: RAC hides outside content from assistive technology while a modal is open; test that it does, and that the page does not scroll (iOS in WebKit especially).
7. Forced colours: every overlay gets a real border (a shadow disappears). Reduced motion: enter and exit transitions off under `prefers-reduced-motion`.

**Rationale.** Body mount is what RAC does and costs nothing. The provider fixes the two known failure modes (theme and direction) without making it mandatory.

**Tradeoffs.** Layer tokens add public API. Stacking by `z-index` can still be beaten by a consumer's page. The browser top layer (`<dialog>` `showModal`, Popover API) avoids `z-index` fights, but RAC does not use it (to my knowledge, unverified) and it would not fix theme or direction reach. Not recommended now.

**Consequences.** Reversible for the provider. The layer token names are lock-in once published: they join the style contract.

### ADR 0007 candidate: provider, locale, built-in strings and shared state

**Context.** The rule is no built-in user-facing strings. RAC ships translations for its own labels, and uses the browser locale unless told otherwise. `docs/architecture/localization-strategy.md` says to use `I18nProvider` when the locale differs from the browser, and that React Aria takes keyboard direction from that locale, not from `dir`. The two must match.

**Decision (proposed).** Provide one small client `Provider` that takes `locale` and `direction`, wraps `I18nProvider`, sets `lang` and `dir` on the overlay container, and nothing else. No global store. No registry. Overlay and field state stay local (RAC state hooks) and controlled or uncontrolled through props, as today.

**Rationale.** Locale mismatch silently produces English screen reader text on an Arabic page, which is a correctness issue for an Arabic first library. One provider is the narrowest fix.

**Tradeoffs.** A provider in the tree is a client boundary (children passed through stay server components). RAC's own strings stay in the bundle (see section 5). If a RAC string cannot be overridden by a prop, the library either accepts that string, wraps the component, or documents it as a limitation.

**Consequences.** Phase 4 Toast needs a region mounted once; the provider is the place, so do not add module level queues without an ADR. Moderate to reverse once consumers adopt it; cheap now.

### ADR 0008 candidate: focus management conventions

**Context.** `useTabStop` exists because React Aria's radio tab stop could land on no radio or one the browser skips. The first fix raced a `setTimeout` and failed 36 of 40 runs; moving the correction to `focusin` brought it to 0 of 40 (milestone report). WebKit still skips a group whose selected option is disabled, as plain HTML does.

**Decision (proposed).** Conventions for Phase 3:

1. Use RAC for roving focus, trapping and restoring (Tabs, Menu, Dialog). Do not hand-write them.
2. A workaround hook like `useTabStop` is allowed only if it is internal, derives its answer from DOM state rather than timers where possible, names the upstream behaviour it works around, has a removal condition, and has a repeated-run test (the 40 run method) in the browser suite.
3. Every action that can remove the focused element (delete a table row, close a dialog whose trigger left, remove an uploaded file) must declare where focus goes. Default order: next sibling item, previous item, the container (given `tabindex="-1"`), then the heading.
4. Sticky headers must not hide focus (WCAG 2.2 2.4.11): provide a scroll padding token.
5. Browser differences found are recorded as declared `test.fail` with the reason, as the radio test already does.

**Rationale.** The Phase 2 lesson is that focus bugs hide in timing and browser differences, and unit tests in jsdom do not see them.

**Tradeoffs.** Convention 3 adds API (for example a focus target prop) to a few components.

**Consequences.** Reversible; it is guidance and tests.

### ADR 0009 candidate: navigation shell and landmark model

**Context.** Nine rows (Header, Second Header, Drawer, Footer, Table of Contents, Skip Link, Menu, Tabs, Pagination) must compose into a page that passes landmark checks. Labels are user facing, so they must arrive as props with required types.

**Decision (proposed).**

1. Components render landmarks only where the HTML spec gives them meaning: `header` (banner only at body level), `nav`, `footer` (contentinfo at body level). The library does not render `main`; the page owns it and the Skip Link points at it.
2. Every `nav` requires an `aria-label` prop in its type. Duplicate labels fail an axe rule (`landmark-unique`), tested in the shell story.
3. Site navigation uses the disclosure pattern (button with `aria-expanded` plus a list of links), not `role="menu"`. `role="menu"` is for action menus only (Dropdown Menu). Whether the matrix row NAV-002 "Menu" means site navigation or an action menu is an Open question, because the matrix records no spec; my Assumption is that ACT-003 is the action menu and NAV-002 is navigation.
4. Drawer: a modal Dialog with a name, containing a `nav`. Open question: whether SHL-002 Navigation Drawer and NAV-005 Slideout Menu are the same component with different placement. Do not build two until the Figma frames are read.
5. Table of Contents is a `nav` of in-page anchors with `aria-current="location"`. The scroll spy is a progressive enhancement, and the static version works without JavaScript.
6. Target size (WCAG 2.5.8, 24px minimum) and consistent help (3.2.6) are checked per component.

**Tradeoffs.** Not rendering `main` means one more thing consumers can get wrong. A `PageShell` composition could do it but adds API; defer to Phase 4 patterns.

**Consequences.** Markup and class structure of shell parts join the style contract. Hard to reverse after publication.

### ADR 0010 candidate: dates and calendar systems

**Context.** Arabic first, Saudi audience. `docs/architecture/localization-strategy.md` lists Umm al-Qura support in `@internationalized/date` and numerals as open items to verify. The DGA analysis lists Hijri requirements as unknown (`docs/research/dga-design-system-analysis.md`). I have no source for what DGA expects. Everything below about the date library comes from my knowledge of it, not from reading it, and must be verified in the spike.

**Options.**

| Option                                                                                  | For                                                                                                                                                                                              | Against                                                                                                                                                                                                                                |
| --------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A. RAC `DatePicker` with `@internationalized/date`, string (ISO 8601) values at our API | Already in the dependency tree, so no new package; many calendars incl. Gregorian and Islamic variants; full keyboard and screen reader behaviour; native form submission through a hidden input | Measured: 51 kB over DropdownInput, and Hijri adds 0.1 kB because every calendar system is already bundled; adds locale and hydration concerns; the string API needs conversion code and a direct `@internationalized/date` dependency |
| B. Same, with `DateValue` objects at our API                                            | Less conversion code                                                                                                                                                                             | Consumers must install and learn `@internationalized/date`; the library type leaks into every consumer; lock-in                                                                                                                        |
| C. Native `input type="date"`                                                           | Near zero bytes                                                                                                                                                                                  | No Hijri; browser-specific look and Arabic behaviour; cannot match the Figma calendar                                                                                                                                                  |

**Decision (proposed).** A, with a Gregorian ISO string (`YYYY-MM-DD`) as the value in and out. Hijri (Umm al-Qura) is a display and entry calendar selected by locale or prop; the stored value is always the Gregorian equivalent. Date only values carry no time zone. "Today" uses the user's local zone unless a `timeZone` prop is given. Numerals (Arabic-Indic or Western) follow the locale string the provider passes, and the default is an owner decision (D5).

**Rationale.** A string value works in server components, forms and JSON with no library knowledge, and hides the date library so it can be swapped. Keeping one stored calendar avoids storing the same date two ways.

**Tradeoffs.** Hijri to Gregorian conversion on every change; Umm al-Qura tables cover a bounded year range (assumption; verify the range and what happens outside it). Time Picker (COM-004) will need zoned values and will reopen the time zone question. Hydration: today's date and `Intl` formatting differ between server and client, so the Next.js smoke test must render a date picker on the server.

**Consequences.** Moderate to reverse before 1.0 (value format is API), expensive after. Do not claim DGA conformance on Hijri until a requirement is found.

### ADR 0011: file upload (accepted 2026-12-09, see docs/adr/0011-file-upload.md)

**Context.** DGA File Upload (FRM-009), no spec read.

**Decision (proposed).**

1. A native `input type="file"` is always present and operable by keyboard. Drag and drop is an addition, never the only path (WCAG 2.5.7).
2. The component is UI only: it lists files, shows status and calls back. It makes no network request. Upload transport, retry and progress values belong to the consumer, passed as props per file.
3. `accept`, `maxSize` and `maxFiles` are client side hints for fast feedback. They are not security. The server must check type (by content, not name or declared type), size and count, and scan for malware. Document this in the component docs and the story.
4. File names are untrusted text: render them as text only, isolated with `<bdi>` or `dir="auto"` so mixed direction names do not reorder surrounding text, and never put them in a URL or HTML sink (lint rule already bans HTML sinks).
5. All announcements ("2 files added", "removed") are strings from the consumer; the component only provides a polite status region.
6. Per-file error messages are linked to the item by `aria-describedby`.

**Rationale.** Keeps the component inside the trust boundary of a UI library and avoids owning CSRF, CORS and storage concerns.

**Tradeoffs.** Consumers write their own upload code. Measured: RAC `DropZone` adds 20.6 kB over DropdownInput and native drop handlers add none, so native handlers are the recommendation (the keyboard path is the button in both cases).

**Consequences.** Reversible.

### ADR 0012 candidate: table

**Decision (proposed).**

1. Native `<table>` first, with a required caption (or `aria-label`), `th scope`, and a server component for the static case.
2. Sorting: a button inside the `th` plus `aria-sort` on the header. Sort state is controlled by the consumer, who sorts or fetches. A link variant (`href`) supports server side sorting without JavaScript.
3. Selection: a checkbox per row, with a header checkbox that has a name and an indeterminate state. The count of selected rows is announced through a consumer supplied status string.
4. Responsive: the table sits in a focusable scroll container with a name (axe `scrollable-region-focusable`). Do not turn rows into blocks with `display: block`; that breaks table semantics in some screen readers. Two dimensional data tables are exempt from WCAG 1.4.10 reflow, so the 320px e2e check needs a documented exemption for this one story.
5. No virtualisation in Phase 3. Pagination (NAV-003) bounds the row count. Virtualisation breaks find in page and screen reader navigation, and needs its own ADR if it is ever needed.
6. RAC `Table` (role `grid`) is out of scope unless the Figma frame needs cell navigation or column resize.

**Tradeoffs.** No built-in cell keyboard navigation or column resize. Moving to RAC `Table` later changes semantics from `table` to `grid`, which is breaking for consumers and tests.

**Consequences.** Moderate to reverse.

### Other shared state

No new global state is proposed. The only context is the provider in ADR 0007. Anything else (for example a toast queue in Phase 4) needs its own ADR first, because module level mutable state is a server rendering hazard.

## 5. Bundle and performance plan

### Measured (Wave 0 spike)

Source: `docs/reports/phase3-wave0-spike-report.md`. Method: throwaway entries that re-export the React Aria parts a wrapper would use, built like `scripts/size.mjs` (Vite 8, minified, React external, gzip). It reproduces the known DropdownInput figure exactly (61.9 kB). "Over DropdownInput" is what a consumer who already has a dropdown pays. Wrapper code and our CSS are not included (DropdownInput's own code is 641 B).

| Entry                        | Alone (kB) | Over DropdownInput (kB) |
| ---------------------------- | ---------- | ----------------------- |
| DropdownInput                | 61.9       |                         |
| Popover                      | 28.2       | 0.8                     |
| Dialog and Modal             | 25.1       | 2.7                     |
| Menu                         | 54.0       | 5.4                     |
| Tabs                         | 34.3       | 3.9                     |
| Tooltip                      | 15.1       | 1.8                     |
| Date Picker (Gregorian)      | 86.6       | 51.1                    |
| Date Picker with Umm al-Qura | 86.7       | 51.2                    |
| Table (React Aria)           | 64.1       | 29.0                    |
| FileTrigger                  | 7.1        | 0.5                     |
| DropZone (React Aria)        | 38.4       | 20.6                    |
| ProgressBar                  | 5.3        | 1.3                     |
| One page with eight blocks   | 126.3      | 64.4                    |

The page is Button, TextInput, DropdownInput, Modal, Tabs, Menu, Date Picker and Tooltip imported together. Native components (Button, Link, Tag, Card, Alert, Breadcrumbs) stay at 0.5 to 0.9 kB.

Against the estimates this plan made before measuring:

| Wave                              | Estimate (before)                                  | Measured                                                                   |
| --------------------------------- | -------------------------------------------------- | -------------------------------------------------------------------------- |
| 1 Overlays (Tooltip, Modal, Menu) | 15 to 35 kB                                        | 1.8, 2.7 and 5.4 kB over DropdownInput, under 10 kB together               |
| 2 Navigation and shell            | 10 to 20 kB                                        | Tabs 3.9 kB; the rest is native                                            |
| 3 Steps and upload                | 5 to 20 kB                                         | ProgressBar 1.3, FileTrigger 0.5; 20.6 only if React Aria DropZone is used |
| 4 Date Picker, Table              | Date Picker 40 to 90; Table 20 to 45 if React Aria | Date Picker 51.1; React Aria Table 29.0; native table about 0              |

What follows from it:

1. The shared overlay and interaction core is about 28 kB (Popover alone is 28.2 kB) and is paid once by the first overlay. After that, ordinary components add 1 to 6 kB each. The budget model of a baseline plus an increment is right.
2. Date Picker is the one large increment. Hijri costs nothing extra because React Aria's `createCalendar` already includes every calendar system, which also means the calendar code cannot be trimmed. Only consumers who import the Date Picker pay for it (`sideEffects: false` is set), and a lazy import is available to them.
3. React Aria `Table` (29 kB) and `DropZone` (21 kB) are the avoidable costs. A native table and native drop handlers cost about nothing.

**The translated strings hypothesis is mostly false.** Unminified, the locale strings are 45 kB of 419 kB (10.8%), in 105 modules for 34 locales. After minification and gzip, removing every locale except `en-US` and `ar-AE` saves 2.2 kB for DropdownInput (3.6%) and 2.0 kB for DropZone, and changes nothing for Popover, Dialog, Menu, Tabs, Tooltip, Date Picker or Table. A locale-stripping build step is not worth its risk.

**Stylesheet (Measured).** Tokens and base rules are 3.0 kB gzip (tokens alone 2.7 kB). The 12 components add 7.6 kB, which is 0.63 kB each on average, for 10.5 kB in `index.css`. A linear projection gives about 41 kB at 60 components, against the 25 kB budget, assuming new components resemble the old ones. Per file, without `base.css`: checkbox 2.5, radio 2.3, dropdown 2.2, button 2.0, textarea 1.6, text-input 1.5, card 1.2, accordion 1.0, alert 1.0, tag 0.8, breadcrumbs 0.7, link 0.5 kB. Four files (checkbox, radio, dropdown, textarea) include a copy of the text input field rules so they work alone, which is why they are the largest.

Still not measured: our wrapper code and CSS for any Phase 3 component, `ExpandableCard`, `SelectableCard` and the Button destructive change (`scripts/size.mjs` omits them), runtime cost, and other bundlers than Vite 8 with Rolldown.

### CI enforcement

`pnpm size` already runs in CI (Verified in `.github/workflows/ci.yml`) but only prints numbers; it asserts nothing, and it does not run inside the browser job. Proposal, no new dependency:

1. Add a `size-budgets.json` beside the script with one budget per export and one for the stylesheet, and make `size.mjs` exit non-zero when one is exceeded.
2. Add every export to the measured list. Derive the list from `dist/index.js` exports instead of hand-writing it, so ExpandableCard and SelectableCard stop being missed.
3. Report incremental cost: size of the entry alone, and size over a declared baseline (DropdownInput). Budget the increment.
4. Print the difference from the previous commit's numbers in the job summary, so a 3 kB jump is visible before it hits a budget.
5. Run the same script over `index.js` and per-component entries, to catch a barrel file that defeats tree shaking (`sideEffects: false` is set, Verified).

Built: items 1 to 3 and 5 (`scripts/size.mjs` with `size-budgets.json`, run in CI). Item 4 is partial: `--compare` prints the change from an earlier `--json` file and the numbers go to the job summary, but CI does not yet fetch the previous commit's numbers to compare against.

### Should the budgets change?

Recommendations, based on the measurements above.

1. React Aria components: replace the single under 20 kB number with an overlay baseline plus an increment. Baseline: 62 kB (DropdownInput, which carries the shared core). Increment: under 6 kB for each ordinary React Aria component (measured 0.8 to 5.4 kB). Named exceptions: Date Picker (about 51 kB). Using React Aria `Table` or `DropZone` needs an owner exception, because native versions are recommended. The numbers should be confirmed with one more measurement of the real wrappers.
2. Stylesheet: keep the 25 kB cap for `index.css` for now and revisit at 30 components with a real number. Report the fixed part (3.0 kB) and the per-component part (0.63 kB average) in `pnpm size` so growth is visible.
3. Per-file CSS budgets: the suggested 2 kB would fail three of today's files (checkbox 2.5, radio 2.3, dropdown 2.2) and leave button at 2.0. Either set the per-file cap at 2.5 kB, or move the field rules the four form files repeat into one shared file first, which also shrinks them.
4. Check for repeated declarations across variants (button and tag have many) before raising any number.

Documentation site Core Web Vitals targets in the roadmap stay Phase 5.

## 6. Test strategy

### Layers (existing, Verified from the milestone report and accessibility strategy)

jsdom unit tests with axe (127 passing), SSR tests, Playwright against built Storybook in Chromium, mobile Chrome, Firefox and WebKit with axe, direction and 320px reflow per story in both locales (349 passed, 11 skipped), and the Next.js smoke test on React 19 (CI also lists 18.3, never run on GitHub).

### Additions for Phase 3

| Concern                   | How to test                                                                                                                                                                       | Notes                                                                              |
| ------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| Overlay open and close    | Browser: open with click and keyboard, close with Esc, outside click and the close button; assert trigger `aria-expanded`                                                         | jsdom cannot judge layout or real focus                                            |
| Focus return              | Browser: after close, `document.activeElement` is the trigger. Second case: the trigger is removed while the overlay is open, and focus lands on the declared fallback            | Repeat runs (the 40 run method from the radio fix) on any flow that touched timing |
| Focus trap and background | Browser: Tab and Shift+Tab cycle inside a Modal; outside content is hidden from assistive technology (`aria-hidden` or `inert`) and not reachable                                 | Check the actual attribute RAC sets; do not assume                                 |
| Scroll lock               | Browser: page scroll position does not change while a Modal is open; no layout shift when the scrollbar disappears                                                                | WebKit and mobile profiles are where iOS problems show                             |
| Keyboard only flows       | Browser: complete each wave's main task with the keyboard alone (open menu, pick item, open dialog, confirm; pick a date; add a file; sort a table)                               | Arrow keys mirror in RTL: assert per locale                                        |
| RTL in portals            | A story with `dir="rtl"` on a subtree inside an LTR page, open each overlay, assert computed `direction`, placement side and that theme variables resolve                         | This is the known failure mode; it is a test before it is a fix                    |
| Reduced motion            | Playwright `emulateMedia({ reducedMotion: "reduce" })`; assert transitions and animations are none and the overlay still works                                                    | Not tested today                                                                   |
| Forced colours            | Playwright `forcedColors: "active"` in the projects that support it (check which do before relying on it); assert overlays and focus indicators have visible borders and outlines | Not tested today; unverified which browsers honour the emulation                   |
| SSR                       | `renderToString` for each server component, no `window` access; Next.js smoke page includes Header, Footer, Steps, Table and a Date Picker                                        | Hydration mismatch is the Date Picker risk                                         |
| Both locales and 320px    | Existing per-story checks, with a documented exemption for the data table story                                                                                                   |                                                                                    |
| Visual regression         | Not in place; add before Wave 4 if the owner wants it (Phase 1 gap)                                                                                                               |                                                                                    |

### What stays manual

Screen readers (VoiceOver with Safari, NVDA with Firefox and Chrome, TalkBack, per the accessibility strategy), Arabic pronunciation, 200% and 400% zoom, text spacing, touch targets, Windows contrast themes. Automated axe cannot judge whether a dialog's announcement makes sense or whether a calendar grid is usable.

### Definition of done per wave

The project definition (component standards): classification and sources recorded; states implemented; types documented; Arabic and English; RTL and LTR; keyboard; unit, SSR and browser axe tests; Storybook story with limitations; 320px reflow; manual screen reader pass; matrix updated. No implemented component meets it yet. For Phase 3, add:

| Wave | Done means                                                                                                                                                                                                         |
| ---- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 0    | Spike report with measured numbers; ADRs 0006 to 0008 accepted or revised; Figma readings for Wave 1 recorded in the matrix; owner answers on D1 to D4.                                                            |
| 1    | Definition of done met for Tooltip, Modal, Menu; portal RTL and theme tests green; DropdownInput uses the shared popover class; size budgets enforced in CI; manual screen reader pass on Modal and Menu recorded. |
| 2    | Shell story passes landmark axe rules in both locales; Skip Link and sticky header focus tests pass; Next.js smoke covers the server components; manual pass on Header, Drawer, Tabs.                              |
| 3    | Upload keyboard flow and the announcements checked manually; Steps in forced colours; manual pass on Upload.                                                                                                       |
| 4    | Date Picker checked manually in Arabic with both calendars; Table checked manually with sorting and selection; budgets set from the spike are met or an owner exception is recorded.                               |

### Manual screen reader pass: proposal

Facts: the pass is open for Phase 2 and gates beta (risk register R7), and the milestone report asks whether it can happen before Phase 3 builds on those components. My proposal:

1. Pass A, before Wave 1 starts (about half a day to a day, assumption): VoiceOver and Safari on macOS plus NVDA with Firefox on Windows, on the 12 existing components in Arabic and English. It also finds RAC string and locale problems early. Record date, versions, locale and result in the matrix, as the accessibility strategy specifies.
2. Pass B at the end of Wave 1 on Modal, Menu and Tooltip, because overlays are where screen reader behaviour most often differs from what axe sees.
3. Pass C at the end of Wave 2, Pass D at the end of Wave 4 (Date Picker and Table), each as a focused session on that wave only.
4. TalkBack and iOS VoiceOver once, at the end of Wave 2 and again at the end of Wave 4, because these need real devices (I cannot confirm which the owner has).

The script for Pass A is [docs/testing/screen-reader-pass-a.md](../testing/screen-reader-pass-a.md).

The script for Pass E (Wave 4, Date Picker and Table, with the phone checks) is [docs/testing/screen-reader-pass-e.md](../testing/screen-reader-pass-e.md). Pass D covers Wave 3.

The script for Passes B and C (Wave 1 overlays and Wave 2 navigation, plus the phone checks) is [docs/testing/screen-reader-pass-b-c.md](../testing/screen-reader-pass-b-c.md).

This is Open question: who performs the passes (the owner, or a person with screen reader experience), and whether Windows hardware is available.

## 7. Risks

Ranked by likelihood times impact. Likelihood and impact are my judgement, not measured.

| Rank | Risk                                                                                                                                                                    | Likelihood     | Impact                                         | Mitigation                                                                                                                                                                                                                                                | If it fires                                                                                                                                       |
| ---- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------- | ---------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1    | Single maintainer capacity (docs/roadmap.md assumes one part-time maintainer with AI assistance); review and manual testing become the bottleneck                       | high           | high                                           | Waves with a cut line; Wave 0 decisions front loaded; finish and review one wave before starting the next                                                                                                                                                 | Stop starting components. Finish the open wave to the definition of done, move the cut line items to Phase 4, tell the owner the new calendar.    |
| 2    | No spec for Phase 3 rows: all 18 have `not assessed` fidelity and no Figma reading in the matrix; 12 community rows have no spec at all                                 | high           | high (rework)                                  | Record a Figma reading per component before building it; where none exists, mark the component Assumption and label it                                                                                                                                    | Pause that component. Build a minimal accessible version without invented styling, record the gap in the matrix, and ask the owner for the frame. |
| 3    | Overlay accessibility defects (focus, trap, hiding, scroll lock) found late                                                                                             | medium         | high                                           | Overlays first; browser tests per ADR 0006 and 0008; manual passes A and B                                                                                                                                                                                | Stop dependants (Drawer, Date Picker) until the Modal fix lands; add the repeated-run test that reproduces it.                                    |
| 4    | Figma could not be decoded by me: `.fig` files are zip archives I cannot read. Every Figma claim in this plan beyond the repo is unverified                             | certain        | medium                                         | The owner or the coordinator extracts readings (frames, tokens) into the matrix; this plan relies only on repo records                                                                                                                                    | Treat the component as spec unavailable until a reading exists.                                                                                   |
| 5    | Bundle growth, mainly Date Picker and Table, and the stylesheet extrapolation                                                                                           | medium to high | medium                                         | Wave 0 spike (done: Date Picker 51 kB, RAC Table 29 kB measured); incremental budgets in CI; Table native first                                                                                                                                           | If a budget fails, check composition first (strings, duplicated code), then ask the owner (D2 style decision) before raising a number.            |
| 6    | RAC locale and string behaviour conflicts with no built-in strings and the browser locale is used instead of the page locale                                            | medium         | medium to high (wrong announcements in Arabic) | ADR 0007 provider; spike checks every RAC component under `lang="ar"`                                                                                                                                                                                     | Wrap or override the string where a prop exists; document any remaining limitation per component in the matrix.                                   |
| 7    | React Aria versions move. The dependency is `~1.22.1`; RAC releases often, some APIs are marked unstable (`UNSTABLE_` names), and RAC pulls its own React Aria versions | high           | medium                                         | Keep the tilde pin; update on a schedule through the seven day quarantine; keep our class contract free of RAC names (ADR 0002); wrap unstable APIs in one file each (Measured: `UNSTABLE_portalContainer` and `PortalProvider` are the two we depend on) | On a breaking update, hold the old version, run the full browser suite on the new one in a branch, and fix in our wrapper.                        |
| 8    | Phase 2 debt: built on components that have not had a manual pass                                                                                                       | medium         | high                                           | Pass A before Wave 1                                                                                                                                                                                                                                      | Fix defects in Phase 2 components before dependants ship.                                                                                         |
| 9    | Hijri and numerals expectations differ from what is built; no DGA requirement found                                                                                     | medium         | medium                                         | D5; state the assumption in docs; do not claim conformance                                                                                                                                                                                                | Change the default through the provider locale; no component rewrite if the string API holds.                                                     |
| 10   | Hydration mismatches in Date Picker and shell components                                                                                                                | medium         | medium                                         | SSR and Next.js smoke tests include them                                                                                                                                                                                                                  | Move the unstable part (today, formatted dates) into a client only effect and document it.                                                        |
| 11   | Scope creep into Phase 4 (Toast, Notification, Search)                                                                                                                  | medium         | medium                                         | Deferred list in section 2; Phase 3 reserves only the layer and region                                                                                                                                                                                    | Owner decides; any addition removes something else.                                                                                               |
| 12   | Arabic screen reader quality varies and cannot be fully tested                                                                                                          | medium         | medium                                         | Test with at least two screen readers; record limitations                                                                                                                                                                                                 | Record as a known limitation in the matrix, not as a pass.                                                                                        |

## 8. Decisions the owner must make

Reversal cost is relative and applies before any publication; everything gets more expensive after the first release.

Owner answers, 2026-12-07: D1 keep the toggle first; D2 accept the DropdownInput cost as its own tier (about 65 kB gzip, the current ratchet) with no lighter build; D3 the manual screen reader pass runs before Wave 1.

Owner answers, 2026-12-08: D4 the proposed 18 components plus Skip Link, with Wave 4 as the cut line; D5 an ISO `YYYY-MM-DD` Gregorian value, optional Hijri display, numerals following the provider locale; D6 an optional provider; D7 settled by the standing rule that the local Figma exports are the reference (readings recorded in the matrix before each wave); D8 a native table with sort and selection; D9 per-component budgets as proposed in section 5, confirmed once with real wrappers.

**D1. ExpandableCard panel order.** The matrix already records the deviation and marks it "owner approval pending" (Verified at the Card row).

| Option                                                             | Effect                                                                                                                                                                                                                       |
| ------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Keep: toggle first, panel below (current)                          | DOM, Tab and visual order agree; follows the common disclosure pattern with the button before the content it controls. A DGA assessor may flag the difference from Figma.                                                    |
| Follow Figma: panel above the toggle, panel first in the DOM       | Matches Figma. Content, possibly with links, comes before the control that reveals it, so a screen reader user meets the content before the button, and when collapsed the first stop is a button at the bottom of the card. |
| Follow Figma visually with CSS reordering, toggle first in the DOM | Rejected: visual order and focus order disagree (WCAG 1.3.2 and 2.4.3).                                                                                                                                                      |

Recommendation: keep the current order, keep the deviation recorded under ADR 0004 and report it upstream. Reversal cost: low now (DOM order and CSS in one component and its contract line); breaking for consumers after release.

Decided 2026-12-07: keep the current order.

**D2. DropdownInput size (61.9 kB against under 20 kB).**

| Option               | Effect                                                                                                                                                                                                                                                                                                                                                      |
| -------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Accept it and say so | No work. The budget stays unused and meaningless.                                                                                                                                                                                                                                                                                                           |
| Raise the budget     | Honest. Measured: the number would be the 62 kB baseline in section 5.                                                                                                                                                                                                                                                                                      |
| Plan a lighter build | Options are a styled native `select` (small, but the open list cannot be styled to the Figma design and `appearance: base-select` support is not broad enough to rely on; unverified here), or a hand-built listbox (rejected by the standing decision, not to hand-build accessibility primitives). Realistically none is better than RAC for this design. |

Recommendation: accept the cost, do not plan a lighter build, and change the budget model to a shared overlay baseline plus an increment per component (section 5). Select, Popover, ListBox and positioning code are shared with Menu, Tooltip positioning, Date Picker and a later Combobox, so the 61.9 kB is paid once. Measured: the following components cost 0.8 to 5.4 kB over it, apart from Date Picker (51 kB). The caveat is a consumer who only needs one dropdown still pays the whole amount; document that. Reversal cost: low (a number and a script), and the spike found no avoidable composition: bundled locale strings are only 2.2 kB (3.6%).

Decided 2026-12-07: accept the cost. Select-based components get their own tier of about 65 kB gzip, which is the current ratchet in `scripts/size-budgets.json`; no lighter build. The wider budget model is still D9.

**D3. Manual screen reader pass timing.** Options: before Wave 1 (Pass A), at the end of Phase 3, or at Phase 6. Recommendation: Pass A before Wave 1, then per wave as in section 6. Cost to reverse: none, but skipping it makes Phase 3 build on unchecked behaviour, and the Phase 2 exit criterion stays open.

Decided 2026-12-07: Pass A before Wave 1.

**D4. Phase 3 scope.** Options: the 18 plus Skip Link proposed here; a smaller set (drop Table or Date Picker to Phase 4); or a larger set that adds Notification and Toast. Recommendation: the proposed set, with Wave 4 as the cut line. Reversal cost: low until work starts.

**D5. Date API and calendar defaults.** Options for the value: ISO string (recommended) or `DateValue` objects. Options for defaults: Gregorian only, Gregorian with optional Hijri (recommended), Hijri default for Arabic. Numerals: Western digits, Arabic-Indic, or follow the locale. No DGA requirement is recorded, so I cannot recommend a default numeral on evidence; I recommend following the locale string supplied to the provider and letting the page choose. Measured: the Date Picker costs 51 kB whatever the value format, and the calendar systems cannot be trimmed, so the choice does not change size. A string API still needs `@internationalized/date` as a direct dependency. Reversal cost: high after release (the value format is API), low now.

**D6. Provider.** Optional provider (recommended) versus none (body mount only, document the theming limit) versus mandatory. Reversal cost: moderate.

**D7. Who reads the Figma frames and how.** I cannot. Options: the owner exports frames and values per component; the coordinator uses a Figma tool if the file can be reached; or build to the website spec and record "Figma unread". Recommendation: readings recorded in the matrix before each wave; without a reading, mark Assumption. Reversal cost: rework of styles only.

**D8. Table tier.** Native table with sort and selection (recommended) versus RAC `Table` grid. Measured: React Aria `Table` adds 29 kB over DropdownInput, a native table about nothing, which supports the recommendation. Reversal cost: moderate to high after release (semantics change).

**D9. Budget policy.** Replace single numbers with per-component CSS budgets, an overlay baseline plus increments for RAC components, and an index.css cap taken from the spike. Recommendation: yes, with the numbers in section 5 (baseline 62 kB, increment under 6 kB, named exceptions), confirmed once with real wrappers. Reversal cost: low.

## 9. What I could not verify, and the validation still required

| Item                                                                                                  | State                                                                                                                                                                                   | Validation still required                                                                                 |
| ----------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| Any size, test or build result                                                                        | Measured by the Wave 0 spike (one run, macOS, Node 22.19, Vite 8). Wrapper code, CSS of new components and runtime cost are not measured                                                | Extend `pnpm size` with budgets and increments; add the unmeasured exports; repeat with the real wrappers |
| `pnpm check`, `pnpm test:e2e`, `pnpm smoke:next`                                                      | `pnpm check` passed on `main` after the spike (127 unit tests); `pnpm test:e2e` and `pnpm smoke:next` were last run on `d856ca0` (349 e2e passed) and only documents have changed since | Re-run `pnpm test:e2e` and `pnpm smoke:next` before Wave 1 if code has changed                            |
| Figma content                                                                                         | Wave 1 rows (Tooltip, Modal, Menu) were read in the spike and are in the spike report, not yet in the matrix. Other waves are unread                                                    | A person or tool extracts per component readings into the matrix                                          |
| DGA expectations for Hijri, numerals, upload limits, table behaviour                                  | No source in the repo (the localization strategy and DGA analysis list them as open)                                                                                                    | Find a DGA statement, or ask DGA after the permission request is sent                                     |
| Which RAC strings appear in which components and whether props override them                          | Assumption (the size part is measured and small)                                                                                                                                        | Render each RAC component under `lang="ar"` with an English browser and list the announced strings        |
| RAC source exports (Toast stability, portal container prop names, `DropZone` size)                    | Measured: `UNSTABLE_portalContainer` and `PortalProvider` exist; `DropZone` costs 20.6 kB. Toast stability is still unread (Phase 4)                                                    | Read the installed types for Toast before Phase 4                                                         |
| `@internationalized/date` calendars, Umm al-Qura year range, week start and weekend for `ar-SA`       | Umm al-Qura exists in the installed 3.12.4 (Measured). Year range, week start and weekend for `ar-SA` are unverified                                                                    | Test with `ar-SA` and `en-US` when the Date Picker is built                                               |
| Whether the bundle contains all locale strings                                                        | Measured: false. Strings are 2.2 kB gzip of 61.9 kB (3.6%)                                                                                                                              | None                                                                                                      |
| `forcedColors` and `reducedMotion` emulation per Playwright browser                                   | Not checked                                                                                                                                                                             | Check the Playwright docs for the installed version and run a trial                                       |
| Meaning of NAV-002 Menu versus ACT-003 Dropdown Menu, and SHL-002 Drawer versus NAV-005 Slideout Menu | No spec in the matrix                                                                                                                                                                   | Figma frames or DGA pages                                                                                 |
| CI on GitHub                                                                                          | Never run (no remote)                                                                                                                                                                   | Out of scope for Phase 3, still a Phase 1 gap                                                             |
| Effort and calendar                                                                                   | My assumption, based on one data point (Phase 2)                                                                                                                                        | Re-estimate after Wave 0                                                                                  |

Sources read: `docs/implementation-status.md`, `docs/reports/phase2-milestone-report.md`, `docs/roadmap.md`, `docs/risk-register.md`, `docs/architecture/*` (component standards, package architecture, accessibility strategy, localization strategy), `docs/adr/0001` to `0004`, `packages/styles/CONTRACT.md`, `docs/compliance/dga-traceability-matrix.json`, `packages/components/package.json`, `packages/components/src/dropdown-input.tsx`, `card-interactive.tsx`, `use-tab-stop.ts`, `accordion.tsx`, `packages/styles/src/dropdown.css` (popover rules), `scripts/size.mjs`, `.github/workflows/ci.yml`, the RAC 1.22.1 `package.json` in `node_modules`.
