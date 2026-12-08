# ADR 0006: Overlays mount in the body, with layer tokens and an optional themed container

Status: accepted by the owner on 2026-12-08. Full reasoning: docs/plans/phase3-plan.md section 4.
**Decision:** overlays (Modal, Menu, Tooltip, Popover, Drawer, Date Picker) mount in `document.body` and work with no setup. The optional provider (ADR 0007) supplies a portal container that carries `dir`, `lang` and the theme class; the unstable React Aria portal APIs are used in that one file only. Layer tokens, low to high: sticky, drawer and modal, popover, tooltip, toast (reserved). Generic `msh-popover` and `msh-listbox` classes sit beside the existing dropdown classes, so no contract class is renamed. Every overlay has a real border in forced colours and no transitions under reduced motion.
**Tradeoffs:** layer tokens become public API; `z-index` stacking can still lose to a consumer's page; the browser top layer is not used. Figma gives no scrim colour (only a 16px backdrop blur on an internal page), so the scrim value is an Assumption recorded in the matrix.
**Consequences:** the provider is reversible; layer token names are lock-in once published.
