import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axe from "axe-core";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { SearchBoxWithSuggestions, type SearchBoxWithSuggestionsProps } from "../src/index.js";

afterEach(cleanup);

const list = ["passport renewal", "passport fees", "visa"];

function setup(props: Partial<SearchBoxWithSuggestionsProps> = {}) {
  return render(
    <SearchBoxWithSuggestions
      label="Search the site"
      clearLabel="Clear"
      submitLabel="Search"
      name="q"
      suggestions={list}
      {...props}
    />,
  );
}

describe("SearchBoxWithSuggestions", () => {
  it("is a search landmark with a combobox that is closed until the user types", async () => {
    const { container } = setup();
    expect(screen.getByRole("search")).toBeTruthy();
    const box = screen.getByRole("combobox", { name: "Search the site" });
    expect(box.getAttribute("aria-expanded")).toBe("false");
    await userEvent.type(box, "pass");
    expect(box.getAttribute("aria-expanded")).toBe("true");
    expect(screen.getAllByRole("option")).toHaveLength(3);
    const result = await axe.run(container, {
      rules: { "color-contrast": { enabled: false }, region: { enabled: false } },
    });
    expect(result.violations.map((v) => v.id)).toEqual([]);
  });

  it("shows nothing when the consumer passes no suggestions", async () => {
    setup({ suggestions: [] });
    await userEvent.type(screen.getByRole("combobox"), "x");
    expect(screen.queryByRole("listbox")).toBeNull();
  });

  it("reports every change so the consumer can refilter", async () => {
    const onChange = vi.fn();
    setup({ onChange });
    await userEvent.type(screen.getByRole("combobox"), "vi");
    expect(onChange).toHaveBeenLastCalledWith("vi");
  });

  it("searches for the highlighted suggestion with Enter", async () => {
    const onSearch = vi.fn();
    setup({ onSearch });
    await userEvent.type(screen.getByRole("combobox"), "pass");
    await userEvent.keyboard("{ArrowDown}{Enter}");
    expect(onSearch).toHaveBeenCalledWith("passport renewal");
  });

  it("searches for a clicked suggestion", async () => {
    const onSearch = vi.fn();
    setup({ onSearch });
    await userEvent.type(screen.getByRole("combobox"), "pass");
    await userEvent.click(screen.getByRole("option", { name: "passport fees" }));
    expect(onSearch).toHaveBeenCalledWith("passport fees");
  });

  it("searches for the typed text with Enter when nothing is highlighted, while the list is open", async () => {
    const onSearch = vi.fn();
    setup({ onSearch });
    await userEvent.type(screen.getByRole("combobox"), "pass{Enter}");
    expect(onSearch).toHaveBeenCalledTimes(1);
    expect(onSearch).toHaveBeenCalledWith("pass");
  });

  it("closes the list with Escape first and clears the text with the second Escape", async () => {
    setup();
    const box = screen.getByRole<HTMLInputElement>("combobox");
    await userEvent.type(box, "pass");
    await userEvent.keyboard("{Escape}");
    expect(box.getAttribute("aria-expanded")).toBe("false");
    expect(box.value).toBe("pass");
    await userEvent.keyboard("{Escape}");
    expect(box.value).toBe("");
  });

  it("clears with the button and keeps focus in the field", async () => {
    setup({ defaultValue: "visa" });
    await userEvent.click(screen.getByRole("button", { name: "Clear" }));
    const box = screen.getByRole<HTMLInputElement>("combobox");
    expect(box.value).toBe("");
    expect(document.activeElement).toBe(box);
    expect(screen.queryByRole("button", { name: "Clear" })).toBeNull();
  });

  it("stays a plain GET form with the field name", () => {
    const { container } = setup({ action: "/search" });
    expect(container.querySelector("form")!.getAttribute("action")).toBe("/search");
    expect(container.querySelector("input")!.getAttribute("name")).toBe("q");
  });

  it("renders on the server", () => {
    const html = renderToString(
      <SearchBoxWithSuggestions label="S" clearLabel="C" submitLabel="G" suggestions={list} />,
    );
    expect(html).toContain('role="search"');
    expect(html).not.toContain('role="option"');
  });
});
