# Phase 3 Wave 0 spike report (2026-12-06)

Mashrabiya UI is unofficial and not affiliated with, endorsed by or certified by DGA. This report answers the measurement questions in section 5 of `docs/plans/phase3-plan.md` and records the Figma readings for the Wave 1 rows. Nothing was built into the library. The measuring script is `scripts/spike-wave0.mjs`.

## Verdict

The plan's bundle estimates were too pessimistic for overlays and navigation and about right for Date Picker, Table and DropZone. The "translated strings" hypothesis is mostly false. Most of the cost of a React Aria component is a shared core that is paid once, so the budget model should be a baseline plus an increment, as the plan proposed. Three components carry a real increment: Date Picker (51 kB), RAC Table (29 kB) and RAC DropZone (21 kB). Two of those have a native alternative.

## Method and limits

Each candidate is a throwaway entry that re-exports the React Aria parts a wrapper would use, built the way `scripts/size.mjs` builds components: Vite 8 with Rolldown, minified ES module, React external, gzip. The method reproduces the known DropdownInput figure exactly (61.9 kB), so the other numbers are comparable.

- Verified: one run on macOS with Node 22.19, versions from the lockfile (React Aria Components 1.22.1).
- Not included: our own wrapper code (DropdownInput's own code is 641 B gzip, so wrappers add little) and our CSS.
- Not tested: runtime performance, Windows, other bundlers (a consumer using webpack or esbuild can differ by a few percent).
- "Alone" is the size of the entry by itself. "Over DropdownInput" is the size of DropdownInput plus the candidate, minus DropdownInput alone, which is what a consumer who already uses a dropdown pays.

## Bundle measurements (kB gzip)

| Entry                                                                              | Alone | Alone, other locales stripped | Over DropdownInput | Over DropdownInput, stripped |
| ---------------------------------------------------------------------------------- | ----- | ----------------------------- | ------------------ | ---------------------------- |
| DropdownInput                                                                      | 61.9  | 59.7                          |                    |                              |
| Select (what DropdownInput uses)                                                   | 63.9  | 61.7                          | 2.6                | 2.6                          |
| Popover                                                                            | 28.2  | 28.2                          | 0.8                | 0.8                          |
| Dialog and Modal                                                                   | 25.1  | 25.1                          | 2.7                | 2.7                          |
| Menu                                                                               | 54.0  | 54.0                          | 5.4                | 5.4                          |
| Tabs                                                                               | 34.3  | 34.3                          | 3.9                | 3.9                          |
| Tooltip                                                                            | 15.1  | 15.1                          | 1.8                | 1.8                          |
| Date picker (Gregorian)                                                            | 86.6  | 86.6                          | 51.1               | 50.9                         |
| Date picker with Umm al-Qura                                                       | 86.7  | 86.7                          | 51.2               | 51.1                         |
| Table (React Aria)                                                                 | 64.1  | 64.1                          | 29.0               | 28.8                         |
| FileTrigger                                                                        | 7.1   | 7.1                           | 0.5                | 0.5                          |
| DropZone                                                                           | 38.4  | 36.4                          | 20.6               | 20.7                         |
| ProgressBar                                                                        | 5.3   | 5.3                           | 1.3                | 1.2                          |
| Disclosure (reference for our Accordion)                                           | 15.8  | 15.8                          | 1.3                | 1.3                          |
| One page: Button, TextInput, DropdownInput, Modal, Tabs, Menu, DatePicker, Tooltip | 126.3 | 124.0                         |                    |                              |

What this says:

1. The shared overlay and interaction core is about 28 kB (Popover alone is 28.2). Everything that opens a layer reuses it. After it, Tooltip, Modal, Menu and Tabs each add 1.8 to 5.4 kB. The plan's guess for the whole of Wave 1 was 15 to 35 kB over the first overlay component, and the three Wave 1 components measure under 10 kB together.
2. A page with eight of the Phase 3 and Phase 2 building blocks costs 126 kB, which is 64 kB more than DropdownInput alone, and 51 kB of that increment is the Date Picker.
3. Umm al-Qura adds 0.1 kB because React Aria's calendar already pulls in every calendar system through `createCalendar`. The Hijri calendar is free, and so is every other calendar system, which also means the calendar code cannot be trimmed from the Date Picker.
4. DropZone costs 20.6 kB for drag and drop that native `dragenter`, `dragover` and `drop` events can do. FileTrigger (0.5 kB) wraps the native file input and is cheap.
5. React Aria's Table costs 29 kB over what a consumer already has. A native `<table>` costs about nothing.

## The translated strings hypothesis

The plan guessed that bundled locale strings might explain a large part of the 61.9 kB. Unminified, they are 45 kB of 419 kB (10.8%), in 105 modules across 34 locales and three packages. After minification and gzip, stripping every locale except `en-US` and `ar-AE` saves 2.2 kB for DropdownInput (3.6%) and 2.0 kB for DropZone. Popover, Dialog, Menu, Tabs, Tooltip, Date Picker and Table show no size change when the locales are stripped. Strings compress very well, so they are not where the size is.

Consequence: a locale-stripping build step is not worth its risk for this. The strings are still a real tension with the "no built-in user-facing strings" rule, but it is a rule about our wrappers' API, and React Aria's own announcements and labels keep coming from its dictionaries. If the rule is meant to cover those, the cost is a provider that sets the locale (ADR candidate 0007), not a size problem.

Bundle composition of DropdownInput, unminified: React Aria hooks 68.3%, React Stately 8.9%, React Aria Components 10.7%, strings 10.8%, our own code 0.5%.

## Stylesheet split

| Part                                                | gzip    |
| --------------------------------------------------- | ------- |
| Tokens (`tokens.css`)                               | 2.7 kB  |
| Tokens plus base rules (`base.css`, fixed)          | 3.0 kB  |
| All components, 12 of them (`index.css` minus base) | 7.6 kB  |
| Average per component                               | 0.63 kB |
| `index.css` in total                                | 10.5 kB |

Linear projection: 3.0 kB fixed plus 0.63 kB per component gives about 41 kB at 60 components, against the proposed 25 kB. That is lower than the plan's 52 kB, and still over. It assumes the new components look like the old ones, and tokens will keep growing with them, so treat it as a rough guide only.

Per-file sizes, gzip, each file read without `base.css`: checkbox 2.5, radio 2.3, dropdown 2.2, button 2.0, textarea 1.6, text-input 1.5, card 1.2, accordion 1.0, alert 1.0, tag 0.8, breadcrumbs 0.7, link 0.5 kB. Four of them (checkbox, radio, dropdown, textarea) include a copy of the text-input field rules so that each file works alone, which is why they are the largest. A per-file budget of 2 kB would fail three of today's files, so the proposed number needs adjusting if per-file budgets are adopted.

## Portal and provider facts (Verified in the installed package)

- `Modal`, `Tooltip` and `Popover` accept `UNSTABLE_portalContainer?: Element`. `react-aria` exports a `PortalProvider` as well. Both are marked unstable. ADR 0006 and 0007 should confine this to one place in our code (the provider) so a rename in a later React Aria release is a one-file change.
- `@internationalized/date` is a dependency of React Aria Components (`^3.12.4`, 3.12.4 installed) and contains an Umm al-Qura calendar. It is not a direct dependency of `@mashrabiya-ui/components`, and pnpm resolves strictly, so our own code cannot import it today. The plan said no new package is needed for the Date Picker; that holds for React Aria's internals, but any of our own code that creates a calendar or parses a date (the Hijri option, the ISO string value) needs it added to `packages/components/package.json`. Recommended range: the same caret range React Aria uses.

## Figma readings, Wave 1 rows

From the Figma export decoded earlier in the project. A canvas exists for every Phase 3 row (Tooltip, Modals, Menu, Dropdown Input, Tabs, Pagination, UI Shell header, drawer, second level header, table of contents and footer, File upload, Progress indicator, Progress Bar, Radial Stepper, Date Picker, Table, Slideout Menu and more), so reading the rest is possible. These readings are not yet in the matrix, because the matrix rows describe built behaviour.

| Row                   | Variant properties                                                                                                                                       | Readings                                                                                                                                                                                                                                                                                                                                                   |
| --------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Tooltip               | RTL, Inverted, Beak placement (None, Top, Bottom, Left, Right), Beak alignment (Start, Center, End); trigger "Help Icon" with Open, Placement, Alignment | 240px wide, radius 4, padding 8, gap 8. Light: white fill, title #1f2a37 12/18 semibold, text #384250 12/18. Inverted: fill #1f2a37, title #f9fafb, text #f3f4f6. Shadow: 0 4 6 at 3% plus 0 12 16 at 8%, colour #101828. Beak 28x6. Optional 18px icon.                                                                                                   |
| Modal                 | RTL, Mobile; parts: header (Center align), body (Content: Text or Placeholder), actions (Fill container, Stack, Center align)                            | Desktop 600px, mobile 320px. White fill, radius 8, padding 24, gap 8, shadow 0 32 64 at 14% #101828. Background overlay frames exist (1440x960) but their fill did not resolve in the export: scrim colour and opacity are unverified.                                                                                                                     |
| Menu                  | Menu list item: RTL, Trail element (None, Text, Icon, Button, Tag, Switch), State (Default, Hovered, Pressed, Selected, Focused, Disabled)               | Item 225x40, radius 4, padding 8, gap 8, 24px leading icon, label 16/24 regular. Default text #161616. Hover fill #f3f4f6, pressed #e5e7eb, selected fill #f3fcf6 with text #1b8354, focused 2px #161616 border, disabled text #9da4ae. Container: white, 1px #d2d6db, radius 8, shadow 0 24 48 at 18%; sections with a group label and a #cbd5e1 divider. |
| Dropdown Menu trigger | Dropdown frame: Type (Icon, Button, Avatar), Open                                                                                                        | Appears to be the trigger variants for the same Menu list. Evidence only; I did not confirm that ACT-003 and NAV-002 are the same component.                                                                                                                                                                                                               |

Observations that affect the plan:

- The Figma Menu has group labels and section dividers. DropdownInput does not implement group labels (recorded in the matrix), so the Menu and the Dropdown should share one list-item and section style from the start.
- The focus style is again a 2px #161616 border. The library draws focus as an outside ring, which is already a recorded deviation.
- The Menu item states are a complete set (including Selected), unlike the destructive Button.

## What changes in the plan

| Plan statement                                           | After the spike                                                                                             |
| -------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| Wave 1 marginal cost 15 to 35 kB                         | Tooltip 1.8, Modal 2.7, Menu 5.4 kB over DropdownInput (under 10 kB together). Shared core is paid already. |
| Wave 2 about 10 to 20 kB                                 | Tabs 3.9 kB; the rest is native. Likely under 10 kB.                                                        |
| Wave 3 about 5 to 20 kB                                  | FileTrigger 0.5, ProgressBar 1.3; DropZone 20.6 only if used. Recommendation: native drag events, 0 kB.     |
| Date Picker 40 to 90 kB, very low confidence             | 51 kB over DropdownInput, measured. Hijri adds nothing.                                                     |
| Table 1 to 3 kB native, 20 to 45 kB if React Aria        | 29 kB for React Aria, measured. Supports the native choice (D8).                                            |
| Strings may explain much of 61.9 kB                      | 2.2 kB (3.6%). Not a lever.                                                                                 |
| Stylesheet about 0.9 kB per component, about 52 kB at 60 | 0.63 kB per component over a fixed 3.0 kB, about 41 kB at 60. Still over 25 kB.                             |
| Date Picker needs no new package                         | True for React Aria, but `@internationalized/date` must become a direct dependency for our own use.         |
| A portal container may be possible                       | Verified: `UNSTABLE_portalContainer` on Modal, Tooltip and Popover, and a `PortalProvider`; both unstable.  |

## Recommendations to the owner

These follow the data. They are recommendations, not decisions.

1. D2, the DropdownInput budget: accept 61.9 kB. It is the cost of the shared core, which every overlay then reuses for 1 to 5 kB each.
2. Budget policy (D9): adopt a baseline plus increment model. Suggested starting numbers, to be confirmed after one more build: overlay baseline 62 kB, increment under 6 kB for each ordinary React Aria component, and named exceptions for Date Picker (about 51 kB) and anything that uses DropZone or React Aria Table.
3. D8, the table: native `<table>`. It saves 29 kB, and the plan already preferred it.
4. Upload: native drag and drop events over DropZone. It saves about 21 kB and avoids a dependency on an API this plan could not read.
5. Date Picker: ship it as opt-in cost. The library is tree-shakeable (`sideEffects: false`), so only consumers who import it pay the 51 kB. Consider documenting a lazy import for pages that use it.
6. Stylesheet: keep the 25 kB budget for now and add the fixed and per-component split to `pnpm size`, so growth is visible. Revisit at 30 components. Consider moving the repeated field rules into one shared file to make the per-file files smaller.
7. Do not add a locale-stripping step.

## Wave 0 items not done here

- 0.1 is partly done. The measurement exists as a separate script. The plan asked to extend `scripts/size.mjs` with budgets, derive its export list from `dist/index.js` and report increments. That is not done, and `ExpandableCard`, `SelectableCard` and the Button destructive change are still not measured by `pnpm size`.
- 0.2 is done for the four Wave 1 rows only, and not entered in the matrix. Later waves need the same reading before they start.
- 0.3, accepting or revising ADR candidates 0006 to 0008, is the architect and owner's work. The facts above should be folded into them.
- 0.4, owner decisions D1 to D4, is open. D1 (ExpandableCard panel order) is still waiting.
- 0.5, scheduling the manual screen reader pass, is open and needs a person with a screen reader.
- Untested: one more build of the page-level numbers on a second bundler, and runtime cost.

## Reproduce

```
pnpm build
node scripts/spike-wave0.mjs
```

The script writes its entries to `packages/components/.spike`, builds them and removes the directory afterwards. It prints the table above in Markdown.
