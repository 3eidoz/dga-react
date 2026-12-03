# DGA design system analysis

Last verified: 2026-12-03. Labels: **Verified** (read from a DGA source), **Third party**, **Assumption**, **Missing**.

## Sources

| Source                                                                                                            | Version / date                   | Status                                                                  |
| ----------------------------------------------------------------------------------------------------------------- | -------------------------------- | ----------------------------------------------------------------------- |
| https://design.dga.gov.sa (rendered in a browser; plain HTTP fetch returns an empty shell)                        | 4.0.0, release date not shown    | Verified                                                                |
| Change log: https://design.dga.gov.sa/updates/change-log                                                          | 18 releases, 1.0.0 to 4.0.0      | Verified                                                                |
| Figma community files, 23 exports supplied locally (Foundations, Components, Mobile Components, Icons, templates) | exported 2026-11-08              | Verified (file contents). Publisher licence not recorded in the exports |
| Introduction guide PDF on dga.gov.sa                                                                              | 1.0, 2024-11-17                  | Verified (T1 research)                                                  |
| Web accessibility guideline DGA-1-2-4-203                                                                         | 1.0, 2022, WCAG 2.1              | Verified (T1 research)                                                  |
| Profile https://www.figma.com/@sdga                                                                               | returned 403 to automated access | Missing                                                                 |
| Contact published on the site                                                                                     | DS-DGA@dga.gov.sa                | Verified                                                                |

## Release 4.0.0 (Verified)

Hajj template, AI section, Saudi font applied across the system, icon set migrated.
The typography page limits the Saudi font to national and seasonal occasions and main headings.
IBM Plex Sans Arabic remains the interface typeface.

## Foundations (Verified in Figma and on the live site)

- Variable collections: Primitives (245), Themes with Light and Dark modes (366), Spacing (104) and Typography (46) with Desktop, Tablet and Mobile modes, Radius (8), Widths (12), Containers (max 1280, padding 32 desktop and 16 mobile).
- Primary green 600 `#1b8354`. Radius 0, 2, 4, 8, 16, 24, 9999.
- Type: display 72/90 down to 24/32, text 20/30 down to 10/14; weights regular, medium, semibold, bold. Display sizes shrink on tablet and mobile (72, 56, 48).
- Shadows xs to 3xl, base color `#101828` with alpha.
- Grid styles for desktop, tablet and mobile exist.
- Focus (Button, Focused state): 2px `#161616` border with an inner 3px white outline. Input focus: 2px dark underline and medium shadow.
- Stated accessibility target on the typography page: WCAG 2.1 AA.

## Figma export compared with the live site (2026-12-03)

Method: Figma variables decoded from the exports and matched by name to computed CSS variables on design.dga.gov.sa.

| Set                   | Compared | Identical | Differ by one unit per channel | Real differences |
| --------------------- | -------- | --------- | ------------------------------ | ---------------- |
| Primitive colors      | 98       | 82        | 16                             | 0                |
| Semantic light colors | 333      | 273       | 55                             | 5                |

33 semantic variables had no name match and were not compared. Radius and type scale match. Dark mode and component spacing were not compared.

Real differences (Figma, then live):

| Variable                | Figma   | Live    |
| ----------------------- | ------- | ------- |
| control-primary-pressed | #104631 | #14573a |
| control-neutral-pressed | #6c737f | #4d5761 |
| control-ripple-effect   | #f3f4f6 | #e5e7eb |
| control-disabled        | #d2d6db | #9da4ae |
| border-disabled         | #d2d6db | #9da4ae |

This project follows Figma. Which one is authoritative is an open question for DGA.

## Life Journeys

The live template page exists. The sample code supplied with the download (`LifeJourneys/`) imports
`platformscode-new-react` (Breadcrumbs, Button, Divider, Icon, RadialStepper, Tabs) and `@platformscode/icons`,
plus application-local paths, so it does not run on its own. No pixel comparison with Figma was done.

## Accessibility and RTL

DGA-1-2-4-203 requires at least WCAG 2.1 AA for government websites (Verified). Component-level RTL rules were
not found as text; the Figma components carry an `RTL` variant property (Verified). An assessment tool named
"Munir" was not found in two searches (Missing).

## Government identity

Digital Stamp, logos and emblems identify real government sites. This project ships none of them.
Figma footers state "All Right Reserved For Digital Government Authority".

## Missing

Responsive breakpoint values as tokens, written Arabic and RTL rules, Hijri calendar requirements, a licence for reuse.
