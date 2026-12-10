# Phase 3 close-out review (2026-12-10)

Mashrabiya UI is unofficial and not affiliated with, endorsed by or certified by DGA. This review follows the Phase 3 plan's rule to finish and review a wave before starting the next. Claims are labelled Verified (read or measured on 2026-12-10), Assumption or Open question.

## Verdict

Phase 3 is code complete and not closed. All four waves are merged. The exit criteria in the plan's definition of done are not met, because no manual screen reader pass has been recorded.

## What was built (Verified, matrix and repository)

18 official rows were planned for Phase 3, plus Skip Link as a community extension. The matrix shows all of them as Implemented, except Date Picker and Table, which are In progress because variants were left out on purpose.

| Wave | Rows                                                                                                                                                               |
| ---- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 1    | Tooltip, Modal, Dropdown Menu and Menu (shared overlay layer, provider, ADRs 0006 to 0008)                                                                         |
| 2    | Pagination, Skip Link, Footer, Tabs, Table of Contents, Navigation Header, Second Navigation Header, Navigation Drawer, Slideout Menu, page shell story (ADR 0009) |
| 3    | Progress Bar, Progress Indicator, Radial Stepper, File Upload (ADR 0011)                                                                                           |
| 4    | Date Picker (ADR 0010), Table (ADR 0012)                                                                                                                           |

Also merged in this phase: the per-component token CSS split (ADR 0013), the size budget ratchet, the Next.js consumer smoke test, and the Storybook upgrade to 11.0.3.

## Quality evidence (Verified)

- 234 unit and SSR tests in 34 files, all passing; 876 browser tests listed (axe WCAG 2.2 AA and reflow per story in `ar-SA` and `en`, plus keyboard flows).
- The last runs on `main` passed all four required checks (verify, browser, consumer 18.3, consumer 19).
- Every component has Arabic and English stories, RTL and LTR checks, a 320px check and a matrix row with recorded deviations.

## Open items

1. **Manual screen reader passes: none recorded.** Passes A (Phase 2 components), B and C (Wave 1 and 2), D (Wave 3) and E (Wave 4) have scripts in `docs/testing/` and no report in `docs/reports/`. Every matrix row says "automated only; manual screen reader testing pending". This gates the Phase 3 and Phase 2 exit criteria and beta (risk R7). It needs a person with the screen readers; I cannot do it.
2. **Stylesheet size cap.** `styles/index.css` is 23.7 kB gzip with 31 stylesheets (fixed part 2.2 kB, about 0.7 kB each) against an `indexMaxGzip` cap of 25 kB, so about 1.3 kB of room. The cap came from the roadmap's "25 kB at 60 components". At the current average, 60 stylesheets would be roughly 43 kB (arithmetic from the numbers above, Assumption). Phase 4 will not fit under the cap. Open question for the owner: raise the cap, or stop treating the all-in-one `index.css` as the budgeted entry point and budget per-component files (consumers who import per component already pay only for what they use).
3. **A flaky test with an unknown cause.** The File Upload keyboard e2e test failed twice in CI (run 88 mobile-chrome `en`, run 90 chromium `ar-SA`), passed 50 of 50 locally, and was hardened with a retry (PR 34). The root cause is not found. If it fails again after the retry, treat it as a possible real bug in `FileUpload` (Enter pressed before the click handler is attached after hydration is one hypothesis, not tested).
4. **Owner decision D5 is still open** (numerals and the date placeholder in Date Picker). The component adds no default.
5. **Temporary package age exception.** `pnpm-workspace.yaml` excludes the Storybook 11.0.3 packages from the 7 day quarantine. Remove the list after 2026-12-14.
6. **Deviations to revisit.** Date Picker has 8 recorded deviations (single dates only, no year dropdown, no DD/MM/YY placeholder, no automatic Hijri detection, the 29 day Hijri month limit among them) and Table has 6 (no cell navigation, no filter header cell, consumer-owned sorting). They are choices, not defects, but each is a gap against the Figma frames.
7. **Figma coverage.** The Wave 4 readings were done from decoded exports. For Phase 4 the `.fig` files were not found locally, so those rows have no reading.

## Recommendation

1. Run Pass B and C first (overlays and shell are what Phase 4 Toast and Search will build on), then D and E.
2. Settle the stylesheet cap before Phase 4 Wave 1 adds components.
3. Provide the `.fig` folder so Phase 4 Wave 0 can finish, then accept or revise ADRs 0014 to 0016.
4. Do not mark Phase 3 closed in the roadmap until the passes are recorded.
