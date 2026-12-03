# Existing implementations

Checked 2026-12-03. npm downloads cover 2026-11-02 to 2026-12-01 and include CI and mirror traffic. Coverage and testing claims are self-reported unless noted.

| Project                                  | Owner                                                          | License    | State                                                              | Notes                                                                                                                                                                                                         | Downloads   |
| ---------------------------------------- | -------------------------------------------------------------- | ---------- | ------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------- |
| platformscode-new-react 0.1.45           | maintainers mostly @azmx.sa                                    | ISC        | **DGA's developer page tells developers to install it** (Verified) | Stencil wrapper over @platformscode/core; 8 files, no README, no repository field (inspected)                                                                                                                 | 2,344       |
| @platformscode/react 0.1.18, core 0.0.53 | same group                                                     | ISC / MIT  | active                                                             | starter-template metadata                                                                                                                                                                                     | 115 / 5,471 |
| @hawiyah/react 0.3.0                     | independent; NOTICE credits a National Information Center team | Apache-2.0 | created 2026-11-09, very active, one npm maintainer                | framework-free core and styles with React, Vue, Angular and vanilla adapters; documented asset provenance; React 19 only; no "use client" directive in its 19 dist files (inspected, Next behaviour untested) | 839         |
| @dev-dga/react 1.9.0                     | independent                                                    | MIT        | active                                                             | 65 components, React 19, Radix and React Aria; "use client" in 85 of 322 dist files (inspected); library source is private                                                                                    | 2,388       |
| @maldarabseh/dga-react 1.0.7             | individual                                                     | MIT        | stale since 2025-12                                                | 18 components                                                                                                                                                                                                 | 122         |
| dga-ui-react 1.11.6                      | individual                                                     | MIT        | active                                                             | styled-components                                                                                                                                                                                             | 1,519       |
| NDS-vanilla                              | independent                                                    | MIT        | very active                                                        | HTML/CSS/JS, no React                                                                                                                                                                                         | 27 stars    |
| sdga-ui                                  | individual                                                     | MIT        | active                                                             | Bootstrap theme                                                                                                                                                                                               | 187         |

## Is a new project justified?

The honest answer is "not on feature grounds". A React library referenced by DGA exists, and Hawiyah already
implements the same layered architecture. Component count cannot differentiate a new project.

It can be justified if it delivers what was not found elsewhere:

1. Public library source with accepted code contributions.
2. Recorded manual screen reader results in Arabic and English.
3. Tested React Server Components and React 18.3 support.
4. A documented CSS contract and written provenance for every design value.
5. Governance with more than one maintainer.

It is also justified as a learning project, which is a stated goal. Contributing to Hawiyah remains the main alternative
and should be decided before public release. Not done: running their test suites or an accessibility audit of their output.
