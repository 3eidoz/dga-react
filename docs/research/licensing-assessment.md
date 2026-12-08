# Licensing and naming assessment

Checked 2026-12-03. This is not legal advice.

| Item                                                  | Finding                                                                                                                                  | Gate                                        |
| ----------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------- |
| DGA portal terms (dga.gov.sa/en/terms_and_conditions) | reserve all IP; copying and derivative works need prior written approval (wording obtained through a summarizer and curl)                | **Blocks publication**                      |
| design.dga.gov.sa terms link (my.gov.sa)              | returned 403, unread                                                                                                                     | Open                                        |
| "Open source" wording on DGA sites                    | no licence text found                                                                                                                    | Open                                        |
| Figma community files                                 | Figma states free community files are CC BY 4.0 unless the creator sets other terms; the licence shown on each DGA file was not captured | Open: check each file page                  |
| IBM Plex Sans Arabic                                  | SIL OFL 1.1; not distributed here (development dependency only)                                                                          | OK                                          |
| Saudi font                                            | licensed by the Ministry of Culture, national occasions only                                                                             | Not used                                    |
| Hugeicons (the icon family the DGA site loads)        | free Stroke Rounded set is MIT; Pro sources may not be redistributed                                                                     | **Never copy icons from the site or Figma** |
| Emblem, flag, DGA logo, Digital Stamp                 | reserved or restricted                                                                                                                   | Never ship                                  |
| Riyal symbol artwork                                  | SAMA guideline terms unread                                                                                                              | Render U+20C1 only                          |

## What this repository contains from DGA

Selected color, spacing, radius, type and shadow values, component dimensions and state behaviour,
entered by hand from the Figma exports. No artwork, icons, fonts, documentation text, `.fig` files or DGA code.
Whether even these values may be redistributed is unresolved. A request to DS-DGA@dga.gov.sa is drafted in ../governance/dga-permission-request.md (not sent).

## Publication (2026-12-08)

The owner pushed `main` to the public repository https://github.com/3eidoz/dga-react on 2026-12-08, before the DGA permission request was sent. The "Blocks publication" gate above was overridden by an owner decision, not resolved: the DGA-derived values listed in the previous section are now public. The repository was first named `dga-react`; the same day it was renamed to https://github.com/3eidoz/mashrabiya-ui to match the neutral name in ADR 0005, because the naming check below flags "dga" as readable as official. GitHub redirects the old URL until another repository takes that name.

## Naming

| Check (2026-12-03)                                             | Result                                                         |
| -------------------------------------------------------------- | -------------------------------------------------------------- |
| npm `dga-react`, `@dga-react/{components,tokens,icons,styles}` | 404, packages not found. This does not prove the scope is free |
| GitHub `3eidoz/dga-react`, user `dga-react`                    | not found                                                      |
| `dga-react.com`, `.dev` (RDAP)                                 | not found                                                      |
| Similar names                                                  | @dev-dga/react, @maldarabseh/dga-react, dga-ui-react           |

"DGA" is the authority's acronym and can read as official; a disclaimer reduces but does not remove that risk.
Neutral candidates with no npm package, GitHub name or .com/.dev record found: `mashrabiya-ui` (preferred), `sarh-ui` (domains not checked), `najd-ui`, `sadu-ui`, `nakhla-ui`.
Mashrabiya UI was chosen on 2026-12-03 and rechecked the same day: npm package and `@mashrabiya-ui/components`, GitHub user and .com/.dev records returned not found.
No trademark search (SAIP, WIPO) was done. Suggested description: "Unofficial React components aligned with the DGA Platforms Code".
