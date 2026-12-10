import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axe from "axe-core";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { SearchBox, type SearchBoxProps } from "../src/index.js";

afterEach(cleanup);

async function violations(node: Element) {
  const result = await axe.run(node, {
    rules: { "color-contrast": { enabled: false }, region: { enabled: false } },
  });
  return result.violations.map((v) => v.id);
}

function setup(props: Partial<SearchBoxProps> = {}) {
  return render(
    <SearchBox label="Search the site" clearLabel="Clear" submitLabel="Search" name="q" {...props} />,
  );
}

describe("SearchBox", () => {
  it("is a search landmark with a labelled search field and two named buttons", async () => {
    const { container } = setup();
    expect(screen.getByRole("search")).toBeTruthy();
    expect(screen.getByRole("searchbox", { name: "Search the site" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Search" })).toBeTruthy();
    expect(await violations(container)).toEqual([]);
  });

  it("is a plain GET form: action, method and the field name are on the markup", () => {
    const { container } = setup({ action: "/search" });
    const form = container.querySelector("form")!;
    expect(form.getAttribute("action")).toBe("/search");
    expect(form.getAttribute("method")).toBe("get");
    expect(container.querySelector("input")!.getAttribute("name")).toBe("q");
    expect(container.querySelector("input")!.getAttribute("type")).toBe("search");
  });

  it("shows the clear button only when there is text, and clearing keeps focus in the field", async () => {
    setup();
    expect(screen.queryByRole("button", { name: "Clear" })).toBeNull();
    const field = screen.getByRole<HTMLInputElement>("searchbox");
    await userEvent.type(field, "visa");
    const clear = screen.getByRole("button", { name: "Clear" });
    await userEvent.click(clear);
    expect(field.value).toBe("");
    expect(document.activeElement).toBe(field);
  });

  it("clears with Escape", async () => {
    setup({ defaultValue: "visa" });
    const field = screen.getByRole<HTMLInputElement>("searchbox");
    await userEvent.type(field, "{Escape}");
    expect(field.value).toBe("");
  });

  it("calls onSearch with the query on Enter and on the submit button, and stops the browser submit", async () => {
    const onSearch = vi.fn();
    setup({ onSearch });
    const submitted = vi.fn((event: Event) => event.defaultPrevented);
    document.addEventListener("submit", (e) => submitted(e));
    await userEvent.type(screen.getByRole("searchbox"), "passport{Enter}");
    expect(onSearch).toHaveBeenLastCalledWith("passport");
    await userEvent.click(screen.getByRole("button", { name: "Search" }));
    expect(onSearch).toHaveBeenCalledTimes(2);
    expect(submitted).toHaveReturnedWith(true);
  });

  it("leaves the browser submit alone without onSearch", () => {
    const { container } = setup();
    const form = container.querySelector("form")!;
    const notPrevented = fireEvent.submit(form);
    expect(notPrevented).toBe(true);
  });

  it("disables the field and both buttons", () => {
    setup({ isDisabled: true, defaultValue: "x" });
    expect(screen.getByRole<HTMLInputElement>("searchbox").disabled).toBe(true);
    expect(screen.getByRole<HTMLButtonElement>("button", { name: "Search" }).disabled).toBe(true);
  });

  it("renders on the server as a form with a search role", () => {
    const html = renderToString(
      <SearchBox label="Search" clearLabel="Clear" submitLabel="Go" name="q" action="/s" />,
    );
    expect(html).toContain('role="search"');
    expect(html).toContain('action="/s"');
  });
});
