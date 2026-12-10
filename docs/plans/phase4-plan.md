# Phase 4 plan (2026-12-10)

Mashrabiya UI is unofficial and not affiliated with, endorsed by or certified by DGA. This is a plan, not a record of work done. Claims are labelled Verified (read in the repository), Assumption or Open question. Nothing here has been built or measured yet.

## 1. Verdict and recommended shape

The roadmap names Phase 4 "Government patterns: feedback, rating, service page, search, FAQ", 3 to 5 weeks (Assumption, from `docs/roadmap.md`, not re-estimated). The matrix has no row called "service page" or "FAQ" as a component. They are templates (DGA-PAT-006, DGA-PAT-007), and the feedback, rating and search parts have component rows. So Phase 4 is two different kinds of work, and I recommend not mixing them in one wave:

1. A few new components with real behaviour: Notification and Toast (live regions, a queue), Rating (a radio group or slider pattern), Search Box and Filtration (a form control with suggestions).
2. Templates that compose existing components. They need no new primitive, but they need a decision on what a "template" is in this library (section 4, ADR 0016).

Build order: Wave 0 (Figma readings, three ADRs, owner decisions), Wave 1 feedback, Wave 2 rating and search, Wave 3 templates. Wave 3 is the cut line. Phase 3 left five manual screen reader passes open (see section 6); I recommend running them before Wave 1 starts, as the Phase 3 plan did for Phase 2.

## 2. Scope

### Matrix check (Verified, `docs/compliance/dga-traceability-matrix.json`, 2026-12-10)

Every row below is `Not started`, `designFidelity: "not assessed"`, with no Figma reading recorded. This is the same starting point Phase 3 had, so Wave 0 must read the frames before any component work.

### In Phase 4 (proposed)

| Row                                               | Why                                                                                              | Depends on                                                   |
| ------------------------------------------------- | ------------------------------------------------------------------------------------------------ | ------------------------------------------------------------ |
| FDB-002 Notification                              | Roadmap "feedback". Probably overlaps Alert (Assumption; the Figma frame decides).               | Alert, provider (ADR 0007)                                   |
| FDB-003 Notification Toast                        | Roadmap "feedback". ADR 0007 reserved a region in the provider and forbids a module-level queue. | Provider, ADR 0014                                           |
| FDB-006 Rating                                    | Roadmap "rating". Card already notes a rating slot as a plain child (matrix, Card).              | Radio or Slider decision                                     |
| FRM-012 Search Box                                | Roadmap "search".                                                                                | TextInput, Popover and ListBox from DropdownInput (ADR 0015) |
| FRM-014 Filtration                                | Roadmap "search". Cut line: it needs the Figma frame to say what it filters and how.             | Search Box, Checkbox, Tag                                    |
| STS-001 Loading, STS-004 Skeleton                 | Small, feed Search and Table states. Optional.                                                   | none                                                         |
| PAT-007 FAQ, PAT-010 Search, PAT-006 Service Page | Roadmap "FAQ", "search", "service page".                                                         | Accordion, Search Box, Tabs, Steps, Table, ADR 0016          |
| PAT-005 Feedback Section, PAT-015 Rating Section  | Roadmap "feedback" and "rating" at the page level.                                               | Rating, Notification, ADR 0016                               |

### Deferred (Assumption, to confirm with the owner)

The other 11 patterns (home, contact, form, help, site map, 404, e-participation, about, content page, cookies banner, life journeys, chatbot), the display components (Carousel, List, Code Snippet, Quote, Divider, Avatar, Metric, Content Switcher, Charts, Structured List), Switch, Number Input, Slider, Floating Button, Chip, and the community extensions (Password, Combobox, Multi-select, Time Picker, Phone, OTP, Empty State, Timeline, Popover, Language Switcher, Accessibility Controls). None is named by the Phase 4 roadmap row. Combobox and Multi-select share the Search Box work and get cheaper after Wave 2.

## 3. Per wave

**Wave 0 (before any component).** Read the Figma frames for FDB-002, FDB-003, FDB-006, FRM-012, FRM-014, STS-001, STS-004 and the five templates, and record each reading in the matrix, as Phase 3 did. Write ADRs 0014 to 0016 as proposals for the owner. Spike two things: the size of React Aria `Toast` (not measured; Phase 3 listed its stability in RAC 1.22.1 as unverified) and whether the Search Box suggestions can reuse the DropdownInput listbox without a new bundle tier. Output: a spike report with measured numbers, like `docs/reports/phase3-wave0-spike-report.md`.

**Wave 1, feedback.** Notification (probably a variant of Alert or a thin wrapper; decided by the frame), Toast and its region in the provider. Risks (Assumption): toasts that disappear before they are read (WCAG 2.2.1), focus never moving to a toast, announcements repeated on re-render, a queue that differs between server and client.

**Wave 2, rating and search.** Rating (keyboard model, half values, read-only display, forced colours), Search Box (`role="search"` landmark, clear button, suggestions), Filtration if the frame allows, Loading and Skeleton if time. Risks: the rating pattern is easy to get wrong for screen readers (stars as radio buttons need names such as "3 of 5"), and the search suggestions are a combobox, which is the hardest ARIA pattern in the library.

**Wave 3, templates.** FAQ, Search, Service Page, Feedback Section, Rating Section as Storybook compositions of existing components, each passing the landmark and heading axe rules in both locales. This is the cut line.

## 4. ADR candidates

Numbered from 0014 (0013 is the per-component token CSS ADR).

- **ADR 0014 (notifications and toasts).** Proposed: Notification is an inline, persistent message (Alert family); Toast is transient, rendered in a region mounted by the provider (ADR 0007); the consumer owns the queue through a function, not a module-level store; toasts with actions or errors do not auto-dismiss. Open question: whether Toast belongs in this library at all if the Figma frame shows no queue behaviour.
- **ADR 0015 (search box).** Proposed: a form with `role="search"`, a TextInput and a submit button; suggestions are an opt-in second layer on the DropdownInput listbox; no data fetching in the component (same rule as ADR 0011).
- **ADR 0016 (templates).** Open question with two options: (a) Storybook compositions plus copyable code, nothing exported; (b) exported page-level components. Recommendation: (a). Exported templates freeze page structure into the public API before 1.0, and the Phase 3 shell ADR (0009) already deferred `PageShell` for the same reason.

## 5. Bundle and tests

Not measured. Assumption: Search Box suggestions and Toast could add noticeable weight if they bring a new React Aria collection or the toast queue; the Wave 0 spike measures both against the existing DropdownInput tier (about 61.9 kB). New exports need an entry in `scripts/size-budgets.json` or `pnpm size` fails. Tests follow the existing layers: unit, SSR, axe in both locales, keyboard e2e, 320px reflow, Next.js smoke. Announcement behaviour (toast, rating, search results count) is manual.

## 6. Open items carried over from Phase 3

Manual screen reader passes B (Wave 1 overlays), C (shell), D (steps and upload, script in `docs/testing/screen-reader-pass-d.md`), and the Date Picker and Table checks the Phase 3 definition of done requires for Wave 4. None is recorded. The Phase 3 exit criteria stay open until they are.

## 7. Risks

| Risk                                                                    | Mitigation                                                                             |
| ----------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| One maintainer; review and manual testing are the bottleneck            | Waves with a cut line; finish and review one wave before the next                      |
| Figma frames for these rows may show less than the matrix implies       | Wave 0 reads them first; rows with no usable frame move to "specification unavailable" |
| Combobox semantics in Search Box suggestions                            | Build the plain search form first; suggestions behind an opt-in and a manual pass      |
| Templates freeze page structure too early                               | ADR 0016 option (a)                                                                    |
| Scope creep into the deferred display components and the other patterns | Owner decides; any addition removes something else                                     |

## 8. Decisions the owner must make

- **D1.** Run the open manual screen reader passes before Wave 1? Recommendation: yes, at least B and C.
- **D2.** Templates as Storybook compositions or exported components (ADR 0016)? Recommendation: compositions.
- **D3.** Is Toast in scope, or only inline Notification? Recommendation: decide after the Figma reading in Wave 0.
- **D4.** Keep Filtration in Phase 4 or move it to the cut line? Recommendation: cut line.
- **D5.** Backfill Switch and Number Input (small, no spec risk) alongside Wave 1 or leave them out?

### Owner answers, 2026-12-10

The owner asked to start Wave 0 with the recommendations above: D1 run the open manual screen reader passes first, at least B and C (they are the owner's task and do not block the Wave 0 documents); D2 compositions; D3 decide after the Figma reading; D4 Filtration on the cut line. D5 had no recommendation in the draft; Switch and Number Input stay out of Phase 4 unless the owner says otherwise.

### Wave 0 status, 2026-12-10

Done: size and Toast spike (`docs/reports/phase4-wave0-spike-report.md`, `scripts/spike-phase4-wave0.mjs`), ADRs 0014 to 0016 written as proposals. Figma readings recorded 2026-12-10 for Notification, Notification Toast, Rating and Loading (the exports are in `~/Downloads/DGA/figma`, outside the repository; the first search missed the subfolder). Also read, in a second pass: Search Box, Filtration, Skeleton and the five templates (templates at frame level only, because the instances reference library components that are not in the export). Findings that change the plan: Search Box is a Text Input style field with a leading icon, a clear icon and a trailing icon and no drawn submit button or suggestions list; Filtration is a 320px panel of seven filter types that needs Chip and Slider, which are not built, so it stays on the cut line. ADR 0014 was revised after the reading, because Notification is a page-width banner and not an Alert variant. ADR 0014 was accepted by the owner on 2026-12-10, so Wave 1 can start. ADRs 0015 and 0016 and the remaining readings are still open.

## 9. What I could not verify

The Figma frames for every row above, the real size of React Aria Toast and of a Search Box with suggestions, whether Notification differs from Alert, what Filtration filters, and the effort estimate. Each is a Wave 0 task.
