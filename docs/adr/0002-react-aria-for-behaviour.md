# ADR 0002: React Aria Components for non-trivial behaviour

Status: proposed.
**Decision:** native elements where enough (Button, Alert), React Aria otherwise (TextField).
**Alternatives:** Radix (good overlays, weaker date, collection and i18n story), hand-built (rejected).
**Tradeoffs:** TextInput costs about 12.7 kB gzip with dependencies against under 1 kB for the native components; React-only, so other frameworks do not inherit behaviour.
**Consequences:** replacing it later is moderate work if our own class contract stays free of its names.
