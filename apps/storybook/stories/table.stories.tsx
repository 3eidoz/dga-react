import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
  TableSelectAllCell,
  TableSelectCell,
  TableSortHeaderCell,
  TableStatus,
  type TableSortDirection,
} from "@mashrabiya-ui/components";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useMemo, useState } from "react";
import { t } from "./content";

const meta: Meta<typeof Table> = {
  title: "Components/Table",
  component: Table,
  parameters: {
    docs: {
      description: {
        component:
          'Maps to the Figma "Table" (header, rows, alternating rows, compact, contained, sort and checkbox header cells). Built on the native `table` element (ADR 0012), not a React Aria grid, so it has no cell-by-cell keyboard navigation or column resize. The caption names the table; the scroll region around it is named and focusable so a wide table can be scrolled with the keyboard. Rows never turn into blocks on small screens. The table does not sort, select or paginate: you keep that state, reorder the rows and pass `sort` and `selected` back. Sort headers are a button (`TableSortHeaderCell`) or a link (`sortHref`, works without JavaScript); the state is announced through `aria-sort`. Selection uses real checkboxes with names you supply; announce counts through `TableStatus`. Known deviations: the 20px sort icon sits inside a button at least 24px tall (WCAG 2.5.8); the sort icon shows both arrows when off, which Figma draws as one; the Figma cell types (badge, switch, avatar, actions) are not built, put your own components in `TableCell`.',
      },
    },
  },
};
export default meta;
type Story = StoryObj<typeof Table>;

type Row = ReturnType<typeof t>["table"]["rows"][number];

// minmax(0, 1fr): a grid or flex item defaults to min-width auto, so a wide table would widen its parent instead of scrolling.
const wrap = { display: "grid", gridTemplateColumns: "minmax(0, 1fr)", gap: "2rem" } as const;

function Cells({ row, status }: { row: Row; status?: string }) {
  return (
    <>
      <TableHeaderCell scope="row">{row.id}</TableHeaderCell>
      <TableCell>{row.service}</TableCell>
      <TableCell>{status ?? row.status}</TableCell>
      <TableCell>
        <bdi>{row.date}</bdi>
      </TableCell>
      <TableCell>
        <bdi>{row.amount}</bdi>
      </TableCell>
    </>
  );
}

export const Variants: Story = {
  render: (_args, { globals }) => {
    const c = t(globals.locale).table;
    const head = (
      <TableHead>
        <TableRow>
          <TableHeaderCell>{c.columns.id}</TableHeaderCell>
          <TableHeaderCell>{c.columns.service}</TableHeaderCell>
          <TableHeaderCell>{c.columns.status}</TableHeaderCell>
          <TableHeaderCell>{c.columns.date}</TableHeaderCell>
          <TableHeaderCell>{c.columns.amount}</TableHeaderCell>
        </TableRow>
      </TableHead>
    );
    const body = (
      <TableBody>
        {c.rows.map((row) => (
          <TableRow key={row.id}>
            <Cells row={row} />
          </TableRow>
        ))}
      </TableBody>
    );
    return (
      <div style={wrap}>
        <Table caption={c.caption} scrollLabel={c.scrollLabel}>
          {head}
          {body}
        </Table>
        <Table
          caption={`${c.caption} (striped, contained)`}
          scrollLabel={`${c.scrollLabel} 2`}
          striped
          contained
        >
          {head}
          {body}
        </Table>
        <Table caption={`${c.caption} (compact)`} scrollLabel={`${c.scrollLabel} 3`} compact>
          {head}
          {body}
        </Table>
      </div>
    );
  },
};

function next(sort: TableSortDirection): TableSortDirection {
  return sort === "ascending" ? "descending" : "ascending";
}

function SortingDemo({ locale }: { locale: string }) {
  const c = t(locale).table;
  const [column, setColumn] = useState<"id" | "date" | "amount">("date");
  const [direction, setDirection] = useState<TableSortDirection>("ascending");
  const rows = useMemo(() => {
    const sorted = [...c.rows].sort((a, b) => (a[column] < b[column] ? -1 : a[column] > b[column] ? 1 : 0));
    return direction === "descending" ? sorted.reverse() : sorted;
  }, [c.rows, column, direction]);
  const sortOf = (name: typeof column): TableSortDirection => (column === name ? direction : "none");
  const press = (name: typeof column) => {
    setDirection(column === name ? next(direction) : "ascending");
    setColumn(name);
  };
  return (
    <Table caption={c.caption} scrollLabel={c.scrollLabel} data-testid="sorting-table">
      <TableHead>
        <TableRow>
          <TableSortHeaderCell sort={sortOf("id")} onSort={() => press("id")}>
            {c.columns.id}
          </TableSortHeaderCell>
          <TableHeaderCell>{c.columns.service}</TableHeaderCell>
          <TableHeaderCell>{c.columns.status}</TableHeaderCell>
          <TableSortHeaderCell sort={sortOf("date")} onSort={() => press("date")}>
            {c.columns.date}
          </TableSortHeaderCell>
          <TableSortHeaderCell sort={sortOf("amount")} onSort={() => press("amount")}>
            {c.columns.amount}
          </TableSortHeaderCell>
        </TableRow>
      </TableHead>
      <TableBody>
        {rows.map((row) => (
          <TableRow key={row.id}>
            <Cells row={row} />
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

export const Sorting: Story = {
  render: (_args, { globals }) => (
    <div style={wrap}>
      <SortingDemo locale={globals.locale} />
      <LinkSorting locale={globals.locale} />
    </div>
  ),
};

/** Sorting by link: each header goes to the page sorted by that column, so it works without JavaScript. */
function LinkSorting({ locale }: { locale: string }) {
  const c = t(locale).table;
  return (
    <Table caption={`${c.caption} (links)`} scrollLabel={`${c.scrollLabel} 2`}>
      <TableHead>
        <TableRow>
          <TableHeaderCell sort="none" sortHref="?sort=id">
            {c.columns.id}
          </TableHeaderCell>
          <TableHeaderCell>{c.columns.service}</TableHeaderCell>
          <TableHeaderCell>{c.columns.status}</TableHeaderCell>
          <TableHeaderCell sort="descending" sortHref="?sort=date">
            {c.columns.date}
          </TableHeaderCell>
          <TableHeaderCell sort="none" sortHref="?sort=amount">
            {c.columns.amount}
          </TableHeaderCell>
        </TableRow>
      </TableHead>
      <TableBody>
        {c.rows.map((row) => (
          <TableRow key={row.id}>
            <Cells row={row} />
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

function SelectionDemo({ locale }: { locale: string }) {
  const c = t(locale).table;
  const [selected, setSelected] = useState<string[]>([c.rows[1]!.id]);
  const all = selected.length === c.rows.length;
  const toggle = (id: string, on: boolean) =>
    setSelected((current) => (on ? [...current, id] : current.filter((value) => value !== id)));
  return (
    <div style={wrap}>
      <Table caption={c.caption} scrollLabel={c.scrollLabel} striped data-testid="selection-table">
        <TableHead>
          <TableRow>
            <TableSelectAllCell
              label={c.selectAll}
              checked={all}
              indeterminate={selected.length > 0 && !all}
              onChange={(on) => setSelected(on ? c.rows.map((row) => row.id) : [])}
            />
            <TableHeaderCell>{c.columns.id}</TableHeaderCell>
            <TableHeaderCell>{c.columns.service}</TableHeaderCell>
            <TableHeaderCell>{c.columns.status}</TableHeaderCell>
            <TableHeaderCell>{c.columns.date}</TableHeaderCell>
            <TableHeaderCell>{c.columns.amount}</TableHeaderCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {c.rows.map((row) => (
            <TableRow key={row.id} selected={selected.includes(row.id)}>
              <TableSelectCell
                label={c.selectRow(row.id)}
                checked={selected.includes(row.id)}
                onChange={(on) => toggle(row.id, on)}
              />
              <Cells row={row} />
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <TableStatus data-testid="selection-status">
        {c.selectedCount(selected.length, c.rows.length)}
      </TableStatus>
    </div>
  );
}

export const Selection: Story = {
  render: (_args, { globals }) => <SelectionDemo locale={globals.locale} />,
};
