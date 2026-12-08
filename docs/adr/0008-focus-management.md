# ADR 0008: Focus management conventions

Status: accepted by the owner on 2026-12-08. Full reasoning: docs/plans/phase3-plan.md section 4.
**Decision:** React Aria handles roving focus, trapping and restoring; we do not hand-write them. A workaround hook like `useTabStop` must be internal, read DOM state rather than timers, name the upstream behaviour it works around, state when it can be removed, and pass a 40-run repeat test in the browser suite. Any action that can remove the focused element declares where focus goes: next item, previous item, the container (`tabindex="-1"`), then the heading. Sticky headers get a scroll padding token so focus is not hidden (WCAG 2.2 2.4.11). Known browser differences are declared `test.fail` with the reason.
**Tradeoffs:** a few components gain a focus target prop.
**Consequences:** reversible; it is guidance and tests.
