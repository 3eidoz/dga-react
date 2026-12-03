# ADR 0001: Styles are framework-independent CSS with a public contract

Status: proposed, validated by proof of concept.
**Context:** Vue, Angular and Web Components are future consumers of the same foundation.
**Decision:** plain CSS in `styles`, `msh-` classes, data attributes, cascade layers.
**Alternatives:** CSS Modules (hashed names cannot be a contract), vanilla-extract (build step, no current gain), Tailwind (forces a consumer toolchain), CSS-in-JS (runtime, server component friction).
**Tradeoffs:** no scoping or compile-time class checks; DOM structure becomes public API; Shadow DOM consumers must adopt stylesheets.
**Consequences:** markup changes can be breaking. Hard to reverse after 1.0.
