# Design token architecture

Source: `packages/tokens/src/*.tokens.json` (DTCG `$value` and `$type`). Values were entered from the Figma exports of 2026-11-08.

1. Primitive: `--msh-color-green-600`
2. Semantic: `--msh-semantic-action-primary`
3. Component: `--msh-field-border`

Outputs: CSS variables (references preserved), JS with TypeScript declarations, nested JSON. SCSS and a Tailwind preset are not produced; nothing needs them yet.

Selector: `:where(:root)`. Zero specificity lets consumers override. Subtree themes override semantic or component
variables; primitive overrides apply at the root only. An earlier `data-msh-theme` selector was removed because it
discarded root overrides inside themed subtrees.

Known gaps: only the values used by the three components; no breakpoints (no official token), motion, z-index or opacity;
no responsive type modes; no dark mode (Figma has one, not yet translated). Shadows are plain strings, not DTCG composite tokens.
The visually-hidden helper and spinner timing are literals in CSS.

## Deviation

`--msh-field-border` uses neutral 500 (4.78:1 on white). Figma uses neutral 400 (2.51:1), below WCAG 1.4.11.
