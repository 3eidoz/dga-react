# Roadmap and backlog

Effort figures are assumptions for one part-time maintainer with AI assistance, excluding waiting on DGA or legal answers. Re-estimate after Phase 2.

| Phase                 | Content                                                                                                         | Effort (assumed) | Exit criteria                                                                                                                             |
| --------------------- | --------------------------------------------------------------------------------------------------------------- | ---------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| 0 Research            | done 2026-12-03                                                                                                 | done             | owner decisions                                                                                                                           |
| 1 Foundations         | proof of concept done; add Changesets, secret and code scanning, visual regression                              | 3 to 5 days      | CI green on GitHub                                                                                                                        |
| 2 Core                | Link, Textarea, Checkbox, Radio, Dropdown Input, Tags, Card, Accordion, Breadcrumb; finish Button, Input, Alert | 4 to 6 weeks     | definition of done met, manual screen reader pass                                                                                         |
| 3 Advanced            | navigation, shell, overlays, steps, date picker, upload, table                                                  | 8 to 12 weeks    |                                                                                                                                           |
| 4 Government patterns | feedback, rating, service page, search, FAQ                                                                     | 3 to 5 weeks     |                                                                                                                                           |
| 5 Docs and examples   | docs site decision, Vite, Next.js, fictional bilingual portal, plain HTML token demo                            | 3 to 4 weeks     |                                                                                                                                           |
| 6 Readiness           | security, accessibility, fidelity, performance, browsers                                                        | 2 to 3 weeks     |                                                                                                                                           |
| 7 Release             | alpha, beta, 1.0                                                                                                | calendar time    | alpha: licence and name settled; beta: API frozen, manual accessibility done; 1.0: no open critical issues, one release cycle of feedback |
| 8 Maintenance         | upstream sync, dependencies, issues                                                                             | ongoing          |                                                                                                                                           |

## Prioritized backlog

1. Owner decisions (see implementation-status.md). 2. DGA permission request. 3. Manual accessibility pass on the implemented components.
2. Link and URL sanitiser (done). 5. Remaining Phase 2 components. 6. Icon decision. 7. Dark mode and responsive type tokens. 8. Visual regression against Figma. 9. Performance budgets enforced in CI.

## Proposed budgets (from first measurements, gzip)

styles/index.css 3.8 kB now, budget 25 kB at 60 components. Native component import under 1.5 kB. React Aria based component under 20 kB, shared code counted once. DropdownInput measured 61.8 kB with dependencies on 2026-12-03 (listbox, overlay and positioning code), over this budget; owner decision needed on the budget.

Enforcement (2026-12-06): `pnpm size` now fails CI against `scripts/size-budgets.json`, which holds one entry per export (gzip alone, and the increment over DropdownInput) and the stylesheet caps. The numbers are an initial ratchet, today's sizes plus 5%, not an approved policy; the policy is owner decision D9 in `docs/plans/phase3-plan.md`. A new export without a budget entry also fails.
Documentation site Core Web Vitals: LCP under 2.5 s, INP under 200 ms, CLS under 0.1 (no site yet).
