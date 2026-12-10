# ADR 0012: Table is a native table, with sorting and selection controlled by the consumer

Status: accepted by the owner on 2026-12-10.
**Context:** Table (DSP-011) maps to the Figma Table with sort and checkbox header cells, alternating rows, compact and contained variants. The page can be rendered on the server, and the row count is bounded by Pagination (NAV-003).
**Decision:**

1. A native `table` with a required `caption` (visible or hidden) as its name, `th` with `scope`, and server components for everything that has no state: `Table`, `TableHead`, `TableBody`, `TableRow`, `TableCell`, `TableHeaderCell`, `TableStatus`.
2. Sorting is controlled by the consumer, who sorts or fetches the rows and passes `sort` back. The header text is one button (`TableSortHeaderCell`, client) or one link (`sortHref` on `TableHeaderCell`, no JavaScript). `aria-sort` is on the `th`. The sort icon is decoration.
3. Selection uses a real checkbox per row and a select-all in the header with a mixed (`indeterminate`) state. The consumer supplies the accessible names and a status string shown in `TableStatus` (a polite live region). Selected rows are styled with `data-selected`, not `aria-selected`, which is not allowed on a row of a plain table.
4. The table sits in a `div[role=region][tabindex=0]` with a required name, so a wide table can be scrolled by keyboard. Rows never turn into blocks on small screens. The 320px check asserts that the page does not scroll sideways, not that the table fits.
5. No virtualization, no column resize, no cell keyboard navigation. The React Aria `Table` (role `grid`) is not used.

**Tradeoffs:** no cell-by-cell arrow key navigation and no column resize. A later move to a `grid` role changes semantics and is breaking for consumers and tests. The Figma filter header cell and the cell types (badge, switch, avatar, actions) are not built: consumers put their own components in `TableCell`. The 20px sort icon in the drawing is below the 24px target size, so the whole header text is the button (at least 24px tall) and the icon is only decoration.
**Consequences:** moderate to reverse. Measured on 2026-12-10: the whole Table set adds about 0.8 to 1.0 kB gzip over DropdownInput, against about 29 kB for the React Aria Table.
