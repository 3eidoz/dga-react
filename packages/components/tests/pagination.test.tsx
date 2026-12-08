import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axe from "axe-core";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Pagination, paginationRange, SkipLink } from "../src/index.js";

afterEach(cleanup);

const common = { label: "Results pages", previousLabel: "Previous page", nextLabel: "Next page" };

async function violations(node: Element) {
  const result = await axe.run(node, { rules: { region: { enabled: false } } });
  return result.violations.map((v) => v.id);
}

describe("paginationRange", () => {
  it("collapses runs and never hides a single page behind an ellipsis", () => {
    expect(paginationRange(1, 1)).toEqual([1]);
    expect(paginationRange(1, 5)).toEqual([1, 2, null, 5]);
    expect(paginationRange(5, 10)).toEqual([1, null, 4, 5, 6, null, 10]);
    expect(paginationRange(3, 10)).toEqual([1, 2, 3, 4, null, 10]);
    expect(paginationRange(4, 7)).toEqual([1, 2, 3, 4, 5, 6, 7]);
    expect(paginationRange(10, 10)).toEqual([1, null, 9, 10]);
    expect(paginationRange(5, 10, 0)).toEqual([1, null, 5, null, 10]);
  });
});

describe("Pagination", () => {
  it("link mode: a named landmark of links, the current page marked, safe hrefs, no axe violations", async () => {
    const { container } = render(
      <Pagination
        {...common}
        page={5}
        totalPages={10}
        getHref={(p) => `/results?page=${p}`}
        pageLabel={(text) => `Page ${text}`}
      />,
    );
    const nav = screen.getByRole("navigation", { name: "Results pages" });
    expect(screen.getByRole("link", { name: "Page 5" }).getAttribute("aria-current")).toBe("page");
    expect(screen.getByRole("link", { name: "Previous page" }).getAttribute("href")).toBe("/results?page=4");
    expect(screen.getByRole("link", { name: "Next page" }).getAttribute("rel")).toBe("next");
    expect(nav.querySelectorAll("[aria-hidden=true] .msh-pagination__ellipsis")).toHaveLength(2);
    expect(await violations(container)).toEqual([]);
  });

  it("disables previous on the first page and next on the last, as buttons out of the tab order", () => {
    render(<Pagination {...common} page={1} totalPages={1} getHref={(p) => `?p=${p}`} />);
    const prev = screen.getByRole("button", { name: "Previous page" }) as HTMLButtonElement;
    const next = screen.getByRole("button", { name: "Next page" }) as HTMLButtonElement;
    expect(prev.disabled && next.disabled).toBe(true);
  });

  it("neutralises a script URL from getHref", () => {
    const { container } = render(
      <Pagination {...common} page={2} totalPages={3} getHref={() => "javascript:alert(1)"} />,
    );
    const anchors = container.querySelectorAll("a");
    expect(anchors.length).toBeGreaterThan(0);
    for (const a of anchors) expect(a.hasAttribute("href")).toBe(false);
  });

  it("button mode reports the chosen page", async () => {
    const onPageChange = vi.fn();
    render(<Pagination {...common} page={2} totalPages={3} onPageChange={onPageChange} />);
    await userEvent.click(screen.getByRole("button", { name: "Next page" }));
    await userEvent.click(screen.getByRole("button", { name: "1" }));
    expect(onPageChange.mock.calls).toEqual([[3], [1]]);
    expect(screen.getByRole("button", { name: "2" }).getAttribute("aria-current")).toBe("page");
  });

  it("formats numbers and clamps an out-of-range page", () => {
    const arabic = (n: number) => n.toLocaleString("ar-SA");
    render(
      <Pagination {...common} page={99} totalPages={3} formatPage={arabic} getHref={(p) => `?p=${p}`} />,
    );
    expect(screen.getByRole("link", { name: arabic(3) }).getAttribute("aria-current")).toBe("page");
  });

  it("renders on the server in link mode", () => {
    const html = renderToString(
      <Pagination {...common} page={2} totalPages={3} getHref={(p) => `?p=${p}`} />,
    );
    expect(html).toContain('aria-current="page"');
  });
});

describe("SkipLink", () => {
  it("is a link to an in-page target", () => {
    render(<SkipLink href="#main">Skip to main content</SkipLink>);
    const link = screen.getByRole("link", { name: "Skip to main content" });
    expect(link.getAttribute("href")).toBe("#main");
    expect(link.className).toBe("msh-skip-link");
  });
});
