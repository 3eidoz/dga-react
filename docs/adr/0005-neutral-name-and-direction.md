# ADR 0005: Independent project under a neutral name

Status: accepted by the owner on 2026-12-03.
**Context:** "DGA" is the authority's acronym; a React library referenced by DGA and an independent layered implementation already exist.
**Decision:** continue as a new project, named Mashrabiya UI: packages `@mashrabiya-ui/*`, CSS prefix `msh-` and `--msh-`.
Keep the package name `components` and React peers 18.3 and 19.
**Alternatives:** contribute to Hawiyah; keep "DGA React".
**Tradeoffs:** less discoverable than a name containing "DGA"; the project must earn adoption through public source, tested accessibility, server component support, provenance and governance.
**Open:** npm scope, GitHub organisation and domains are not registered; no trademark search (SAIP, WIPO) has been done. Next.js 16 marks React 18 deprecated, so revisit 18.3 before 1.0.
