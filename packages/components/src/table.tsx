// No "use client": the table, its rows and cells, and link-based sorting need no state, so they render as
// React Server Components. Sort buttons and selection checkboxes live in table-interactive.tsx (ADR 0012).
import {
  forwardRef,
  type HTMLAttributes,
  type ReactNode,
  type TdHTMLAttributes,
  type ThHTMLAttributes,
} from "react";
import { cx } from "./cx.js";
import { safeUrl } from "./safe-url.js";

export type TableSortDirection = "ascending" | "descending" | "none";

export type TableProps = Omit<HTMLAttributes<HTMLTableElement>, "aria-label" | "aria-labelledby"> & {
  /** Names the table and says what it holds, for example "Open requests". Rendered as the native `caption`. */
  caption: ReactNode;
  /** Hide the caption visually while keeping it as the table's name. */
  captionHidden?: boolean;
  /**
   * Names the scrollable region around the table, for example "Open requests, scrollable". The region is
   * focusable so keyboard users can scroll a wide table.
   */
  scrollLabel: string;
  /** Alternate row background. */
  striped?: boolean;
  /** 48px rows instead of 64px. */
  compact?: boolean;
  /** A 1px border and rounded corners around the table. */
  contained?: boolean;
  /** `TableHead` and `TableBody`. */
  children: ReactNode;
};

/**
 * A data table on the native `table` element, wrapped in a named, focusable scroll region. It does not
 * sort, select or paginate by itself: the consumer sorts or fetches the rows and passes the state back
 * (ADR 0012). Columns are not reflowed into blocks on small screens; the table scrolls instead.
 */
export const Table = forwardRef<HTMLTableElement, TableProps>(function Table(
  { caption, captionHidden, scrollLabel, striped, compact, contained, className, children, ...props },
  ref,
) {
  return (
    <div
      className="msh-table-wrap"
      role="region"
      aria-label={scrollLabel}
      tabIndex={0}
      data-contained={contained ? "" : undefined}
    >
      <table
        {...props}
        ref={ref}
        className={cx("msh-table", className)}
        data-striped={striped ? "" : undefined}
        data-compact={compact ? "" : undefined}
      >
        <caption className={captionHidden ? "msh-visually-hidden" : "msh-table__caption"}>{caption}</caption>
        {children}
      </table>
    </div>
  );
});

export const TableHead = forwardRef<HTMLTableSectionElement, HTMLAttributes<HTMLTableSectionElement>>(
  function TableHead({ className, ...props }, ref) {
    return <thead {...props} ref={ref} className={cx("msh-table__head", className)} />;
  },
);

export const TableBody = forwardRef<HTMLTableSectionElement, HTMLAttributes<HTMLTableSectionElement>>(
  function TableBody({ className, ...props }, ref) {
    return <tbody {...props} ref={ref} className={cx("msh-table__body", className)} />;
  },
);

export type TableRowProps = HTMLAttributes<HTMLTableRowElement> & {
  /** Styles the row as selected. The row's own checkbox carries the state for assistive technology. */
  selected?: boolean;
};

export const TableRow = forwardRef<HTMLTableRowElement, TableRowProps>(function TableRow(
  { selected, className, ...props },
  ref,
) {
  return (
    <tr
      {...props}
      ref={ref}
      className={cx("msh-table__row", className)}
      data-selected={selected ? "" : undefined}
    />
  );
});

export type TableCellProps = TdHTMLAttributes<HTMLTableCellElement>;

export const TableCell = forwardRef<HTMLTableCellElement, TableCellProps>(function TableCell(
  { className, ...props },
  ref,
) {
  return <td {...props} ref={ref} className={cx("msh-table__cell", className)} />;
});

/** The arrows of a sort control. Decorative: the state is announced through `aria-sort` on the header. */
export function TableSortIcon() {
  return (
    <svg
      className="msh-table__sort-icon"
      viewBox="0 0 20 20"
      width="20"
      height="20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path className="msh-table__sort-up" d="M6.5 8.5 10 5l3.5 3.5" />
      <path className="msh-table__sort-down" d="M6.5 11.5 10 15l3.5-3.5" />
    </svg>
  );
}

export type TableHeaderCellProps = Omit<ThHTMLAttributes<HTMLTableCellElement>, "aria-sort"> & {
  /** `col` (default) for a column header, `row` for a row header. */
  scope?: "col" | "row";
  /**
   * The current sort of this column. Set it on every sortable column (`none` when it is not the sorted one)
   * so `aria-sort` is announced. Leave it out for columns that cannot be sorted.
   */
  sort?: TableSortDirection;
  /**
   * Makes the header a link to the page sorted by this column, so sorting works without JavaScript. Without
   * it, use `TableSortHeaderCell` for a button.
   */
  sortHref?: string;
};

export const TableHeaderCell = forwardRef<HTMLTableCellElement, TableHeaderCellProps>(
  function TableHeaderCell({ scope = "col", sort, sortHref, className, children, ...props }, ref) {
    const href = sortHref ? safeUrl(sortHref) : undefined;
    return (
      <th
        {...props}
        ref={ref}
        scope={scope}
        aria-sort={sort}
        className={cx("msh-table__header-cell", className)}
        data-sortable={href ? "" : undefined}
        data-sort={sort}
      >
        {href ? (
          <a className="msh-table__sort" href={href}>
            <span className="msh-table__sort-label">{children}</span>
            <TableSortIcon />
          </a>
        ) : (
          children
        )}
      </th>
    );
  },
);

/**
 * A polite live region for what changed in the table, for example "3 of 12 rows selected". Render it once
 * next to the table and change its text; it is hidden visually.
 */
export const TableStatus = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(function TableStatus(
  { className, ...props },
  ref,
) {
  return <div {...props} ref={ref} role="status" className={cx("msh-visually-hidden", className)} />;
});
