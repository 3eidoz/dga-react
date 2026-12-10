# ADR 0016: Page templates are Storybook compositions, not exported components

Status: proposed, 2026-12-10. Not accepted by the owner.
**Context:** The matrix lists 17 official patterns (PAT-001 to PAT-017), page-level templates such as FAQ, Service Page, Search and Rating Section. They compose components that already exist. ADR 0009 already deferred a `PageShell` for the reason below.
**Decision (proposed):**

1. A template is a Storybook story that composes existing components, with the structure written out in code a consumer can copy. Nothing is added to the public exports.
2. Each template story passes the landmark, heading and axe checks in both locales, like the shell story.
3. A template is promoted to an exported component only when two real consumers need the same structure, and with its own ADR.

**Tradeoffs:** consumers copy code instead of importing it, so fixes do not reach them automatically. In return, page structure is not frozen into the public API before 1.0, and every component is still tested on its own.
**Consequences:** cheap to reverse: promoting a template to a component later is additive. The reverse, removing an exported template, is a breaking change.
