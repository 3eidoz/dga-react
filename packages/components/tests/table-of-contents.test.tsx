import { cleanup, render, screen, within } from "@testing-library/react";
import axe from "axe-core";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { TableOfContents, TableOfContentsSpy, type TableOfContentsItem } from "../src/index.js";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

const items: TableOfContentsItem[] = [
  { href: "#about", label: "About the service" },
  { href: "#who", label: "Who can apply", level: 2 },
  { href: "#docs", label: "Documents", level: 3 },
  { href: "#fees", label: "Fees" },
  { href: "#jump", label: "Clamped", level: 3 },
];

describe("TableOfContents", () => {
  it("nests lists by level, clamps skipped levels, marks the current item, and passes axe", async () => {
    const { container } = render(
      <TableOfContents items={items} label="On this page" title="Permit renewal" currentHref="#who" />,
    );
    const nav = screen.getByRole("navigation", { name: "On this page" });
    const top = nav.querySelector(":scope > ul")!;
    expect(top.querySelectorAll(":scope > li")).toHaveLength(2);
    const about = top.querySelector<HTMLElement>(":scope > li")!;
    const docs = within(about).getByRole("link", { name: "Documents" });
    let depth = 0;
    for (let el: Element | null = docs; el && el !== nav; el = el.parentElement)
      if (el.tagName === "UL") depth++;
    expect(depth).toBe(3);
    // A level 3 straight after a level 1 becomes level 2.
    const fees = top.querySelectorAll(":scope > li")[1]!;
    expect(fees.querySelector(":scope > ul > li > a")!.textContent).toBe("Clamped");
    expect(screen.getByRole("link", { name: "Who can apply" }).getAttribute("aria-current")).toBe("location");
    expect(screen.getAllByRole("link").filter((l) => l.hasAttribute("aria-current"))).toHaveLength(1);
    const result = await axe.run(container, { rules: { region: { enabled: false } } });
    expect(result.violations.map((v) => v.id)).toEqual([]);
  });

  it("renders on the server", () => {
    const html = renderToString(<TableOfContents items={items} label="On this page" currentHref="#fees" />);
    expect(html).toContain('aria-current="location"');
  });
});

describe("TableOfContentsSpy", () => {
  it("marks the first section before anything is scrolled, without IntersectionObserver", () => {
    // jsdom has no layout: place each heading 500px further down, all below the top line.
    vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) {
      const index = items.findIndex((i) => i.href === `#${this.id}`);
      return { top: 200 + index * 500 } as DOMRect;
    });
    render(
      <>
        <TableOfContentsSpy items={items} label="On this page" />
        {items.map((i) => (
          <h2 key={i.href} id={i.href.slice(1)}>
            {i.label}
          </h2>
        ))}
      </>,
    );
    expect(screen.getByRole("link", { name: "About the service" }).getAttribute("aria-current")).toBe(
      "location",
    );
  });
});
