# ADR 0003: Build with tsc, one module per component

Status: accepted for proof of concept.
**Decision:** no bundler. Each component file declares its own "use client" need.
**Evidence:** packed tarballs prerender in a Next.js 16.4.6 App Router server page on React 19 and 18.3.
**Tradeoffs:** ESM only; imports need `.js` extensions; no automatic CSS bundling. Easy to reverse.
