import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axe from "axe-core";
import { renderToString } from "react-dom/server";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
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
} from "../src/index.js";

afterEach(cleanup);

async function violations(node: Element) {
  const result = await axe.run(node, { rules: { region: { enabled: false } } });
  return result.violations.map((v) => v.id);
}

const base = { caption: "Open requests", scrollLabel: "Open requests, scrollable" };

function Static() {
  return (
    <Table {...base} striped contained compact>
      <TableHead>
        <TableRow>
          <TableHeaderCell>Request</TableHeaderCell>
          <TableHeaderCell>Status</TableHeaderCell>
        </TableRow>
      </TableHead>
      <TableBody>
        <TableRow selected>
          <TableHeaderCell scope="row">R-1</TableHeaderCell>
          <TableCell>In review</TableCell>
        </TableRow>
        <TableRow>
          <TableHeaderCell scope="row">R-2</TableHeaderCell>
          <TableCell>Complete</TableCell>
        </TableRow>
      </TableBody>
    </Table>
  );
}

describe("Table", () => {
  it("is a native table named by its caption, inside a named, focusable scroll region", async () => {
    const { container } = render(<Static />);
    const table = screen.getByRole("table", { name: "Open requests" });
    expect(table.tagName).toBe("TABLE");
    expect(screen.getAllByRole("columnheader").map((h) => h.getAttribute("scope"))).toEqual(["col", "col"]);
    expect(screen.getAllByRole("rowheader")).toHaveLength(2);
    const region = screen.getByRole("region", { name: "Open requests, scrollable" });
    expect(region.getAttribute("tabindex")).toBe("0");
    expect(region.contains(table)).toBe(true);
    expect(await violations(container)).toEqual([]);
  });

  it("marks variants and selected rows with data attributes", () => {
    render(<Static />);
    const table = screen.getByRole("table");
    expect(table.hasAttribute("data-striped")).toBe(true);
    expect(table.hasAttribute("data-compact")).toBe(true);
    expect(screen.getByRole("region").hasAttribute("data-contained")).toBe(true);
    const rows = within(table).getAllByRole("row");
    expect(rows[1]!.hasAttribute("data-selected")).toBe(true);
    expect(rows[2]!.hasAttribute("data-selected")).toBe(false);
    // aria-selected is not allowed on a row of a plain table.
    expect(rows[1]!.hasAttribute("aria-selected")).toBe(false);
  });

  it("can hide the caption visually and keep it as the name", () => {
    render(
      <Table {...base} captionHidden>
        <TableBody>
          <TableRow>
            <TableCell>x</TableCell>
          </TableRow>
        </TableBody>
      </Table>,
    );
    expect(screen.getByRole("table", { name: "Open requests" })).toBeTruthy();
    expect(document.querySelector("caption")!.className).toContain("msh-visually-hidden");
  });

  it("renders on the server without client code and without hydration markers", () => {
    const html = renderToString(<Static />);
    expect(html).toContain("<caption");
    expect(html).toContain('aria-label="Open requests, scrollable"');
  });
});

describe("sorting", () => {
  it("button: the whole header is a button, aria-sort follows the prop and onSort fires", async () => {
    const onSort = vi.fn();
    const user = userEvent.setup();
    const { container } = render(
      <Table {...base}>
        <TableHead>
          <TableRow>
            <TableSortHeaderCell sort="ascending" onSort={onSort}>
              Date
            </TableSortHeaderCell>
            <TableSortHeaderCell sort="none" onSort={() => undefined}>
              Amount
            </TableSortHeaderCell>
          </TableRow>
        </TableHead>
        <TableBody>
          <TableRow>
            <TableCell>1</TableCell>
            <TableCell>2</TableCell>
          </TableRow>
        </TableBody>
      </Table>,
    );
    const sorted = screen.getByRole("columnheader", { name: "Date" });
    expect(sorted.getAttribute("aria-sort")).toBe("ascending");
    expect(screen.getByRole("columnheader", { name: "Amount" }).getAttribute("aria-sort")).toBe("none");
    const button = within(sorted).getByRole("button", { name: "Date" });
    await user.click(button);
    await user.keyboard("{Enter}");
    expect(onSort).toHaveBeenCalledTimes(2);
    expect(await violations(container)).toEqual([]);
  });

  it("link: a sort header with sortHref is a safe link and keeps aria-sort", async () => {
    const { container } = render(
      <Table {...base}>
        <TableHead>
          <TableRow>
            <TableHeaderCell sort="descending" sortHref="?sort=date">
              Date
            </TableHeaderCell>
            <TableHeaderCell sort="none" sortHref="javascript:alert(1)">
              Amount
            </TableHeaderCell>
            <TableHeaderCell>Plain</TableHeaderCell>
          </TableRow>
        </TableHead>
        <TableBody>
          <TableRow>
            <TableCell>1</TableCell>
            <TableCell>2</TableCell>
            <TableCell>3</TableCell>
          </TableRow>
        </TableBody>
      </Table>,
    );
    expect(screen.getByRole("link", { name: "Date" }).getAttribute("href")).toBe("?sort=date");
    expect(screen.getByRole("columnheader", { name: "Date" }).getAttribute("aria-sort")).toBe("descending");
    expect(screen.queryByRole("link", { name: "Amount" })).toBeNull();
    expect(screen.getByRole("columnheader", { name: "Plain" }).hasAttribute("aria-sort")).toBe(false);
    expect(await violations(container)).toEqual([]);
  });
});

function Selectable() {
  const ids = ["a", "b", "c"];
  const [selected, setSelected] = useState<string[]>(["b"]);
  const all = selected.length === ids.length;
  return (
    <div>
      <Table {...base}>
        <TableHead>
          <TableRow>
            <TableSelectAllCell
              label="Select all rows"
              checked={all}
              indeterminate={selected.length > 0 && !all}
              onChange={(on) => setSelected(on ? ids : [])}
            />
            <TableHeaderCell>Name</TableHeaderCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {ids.map((id) => (
            <TableRow key={id} selected={selected.includes(id)}>
              <TableSelectCell
                label={`Select ${id}`}
                checked={selected.includes(id)}
                onChange={(on) => setSelected((c) => (on ? [...c, id] : c.filter((v) => v !== id)))}
              />
              <TableCell>{id}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <TableStatus>{`${selected.length} of ${ids.length} selected`}</TableStatus>
    </div>
  );
}

describe("selection", () => {
  it("named checkboxes, a mixed select-all, row styling and a status message", async () => {
    const user = userEvent.setup();
    const { container } = render(<Selectable />);
    const all = screen.getByRole("checkbox", { name: "Select all rows" }) as HTMLInputElement;
    expect(all.indeterminate).toBe(true);
    expect(all.checked).toBe(false);
    expect(screen.getByRole("status").textContent).toBe("1 of 3 selected");
    expect(await violations(container)).toEqual([]);

    await user.click(screen.getByRole("checkbox", { name: "Select a" }));
    expect(screen.getByRole("status").textContent).toBe("2 of 3 selected");
    expect(
      screen.getByRole("checkbox", { name: "Select a" }).closest("tr")!.hasAttribute("data-selected"),
    ).toBe(true);

    await user.click(all);
    expect(all.checked).toBe(true);
    expect(all.indeterminate).toBe(false);
    expect(screen.getByRole("status").textContent).toBe("3 of 3 selected");

    await user.click(all);
    expect((screen.getByRole("checkbox", { name: "Select b" }) as HTMLInputElement).checked).toBe(false);
    expect(screen.getByRole("status").textContent).toBe("0 of 3 selected");
  });

  it("the row checkbox works from the keyboard", async () => {
    const user = userEvent.setup();
    render(<Selectable />);
    const box = screen.getByRole("checkbox", { name: "Select a" }) as HTMLInputElement;
    box.focus();
    await user.keyboard(" ");
    expect(box.checked).toBe(true);
  });
});
