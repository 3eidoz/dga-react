"use client";

import { forwardRef, useEffect, useRef, type ThHTMLAttributes } from "react";
import { cx } from "./cx.js";
import { TableSortIcon, type TableSortDirection } from "./table.js";

export type TableSortHeaderCellProps = Omit<
  ThHTMLAttributes<HTMLTableCellElement>,
  "aria-sort" | "onClick"
> & {
  /** The current sort of this column: `none` when another column is the sorted one. */
  sort: TableSortDirection;
  /** Called when the header is pressed. Sort or fetch the rows, then pass the new `sort` back. */
  onSort: () => void;
};

/**
 * A sortable column header: the whole header text is one button, and `aria-sort` on the cell announces the
 * state. The table does not reorder rows itself (ADR 0012).
 */
export const TableSortHeaderCell = forwardRef<HTMLTableCellElement, TableSortHeaderCellProps>(
  function TableSortHeaderCell({ sort, onSort, className, children, ...props }, ref) {
    return (
      <th
        {...props}
        ref={ref}
        scope="col"
        aria-sort={sort}
        className={cx("msh-table__header-cell", className)}
        data-sortable=""
        data-sort={sort}
      >
        <button type="button" className="msh-table__sort" onClick={onSort}>
          <span className="msh-table__sort-label">{children}</span>
          <TableSortIcon />
        </button>
      </th>
    );
  },
);

type CheckProps = {
  checked: boolean;
  onChange: (checked: boolean) => void;
  /** Accessible name, for example "Select row 3" or "Select all rows". Supply it in the page language. */
  label: string;
  disabled?: boolean;
  className?: string;
};

function Check({
  checked,
  onChange,
  label,
  disabled,
  indeterminate,
  className,
}: CheckProps & { indeterminate?: boolean }) {
  const ref = useRef<HTMLInputElement>(null);
  // `indeterminate` is a DOM property with no HTML attribute.
  useEffect(() => {
    if (ref.current) ref.current.indeterminate = Boolean(indeterminate) && !checked;
  }, [indeterminate, checked]);
  return (
    <input
      ref={ref}
      type="checkbox"
      className={cx("msh-table__check", className)}
      checked={checked}
      disabled={disabled}
      aria-label={label}
      onChange={(event) => onChange(event.currentTarget.checked)}
    />
  );
}

export type TableSelectCellProps = CheckProps & {
  /** Use `th scope="row"` when the checkbox is the row's only header. Default is a plain cell. */
  as?: "td" | "th";
};

/** The checkbox cell of one row. Set `selected` on the row too, for the background. */
export function TableSelectCell({ as: Tag = "td", ...props }: TableSelectCellProps) {
  return (
    <Tag className="msh-table__cell msh-table__cell--select" {...(Tag === "th" ? { scope: "row" } : {})}>
      <Check {...props} />
    </Tag>
  );
}

export type TableSelectAllCellProps = CheckProps & {
  /** Some, but not all, rows are selected. Shows the mixed state. */
  indeterminate?: boolean;
};

/** The header cell with the select-all checkbox. Name it for what it selects, for example "Select all rows". */
export function TableSelectAllCell(props: TableSelectAllCellProps) {
  return (
    <th scope="col" className="msh-table__header-cell msh-table__cell--select">
      <Check {...props} />
    </th>
  );
}
