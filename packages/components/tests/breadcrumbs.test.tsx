import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axe from "axe-core";
import { afterEach, describe, expect, it } from "vitest";
import { BreadcrumbItem, Breadcrumbs } from "../src/index.js";

afterEach(cleanup);

async function violations(node: Element) {
  const result = await axe.run(node, {
    rules: { "color-contrast": { enabled: false }, region: { enabled: false } },
  });
  return result.violations.map((v) => v.id);
}

const names = ["الرئيسية", "الخدمات", "الأعمال", "التراخيص", "التصريح", "التجديد"];
function Trail(props: Partial<React.ComponentProps<typeof Breadcrumbs>> & { count?: number } = {}) {
  const { count = 3, ...rest } = props;
  const list = names.slice(0, count);
  return (
    <Breadcrumbs label="مسار التصفح" {...rest}>
      {list.map((n, i) =>
        i === list.length - 1 ? (
          <BreadcrumbItem key={n}>{n}</BreadcrumbItem>
        ) : (
          <BreadcrumbItem key={n} href={`/${i}`}>
            {n}
          </BreadcrumbItem>
        ),
      )}
    </Breadcrumbs>
  );
}

describe("Breadcrumbs", () => {
  it("renders a named navigation landmark with an ordered list of links", () => {
    render(<Trail />);
    const nav = screen.getByRole("navigation", { name: "مسار التصفح" });
    expect(nav.querySelector("ol")).not.toBeNull();
    expect(screen.getAllByRole("listitem")).toHaveLength(3);
    expect(screen.getAllByRole("link").map((a) => a.getAttribute("href"))).toEqual(["/0", "/1"]);
  });

  it("marks only the last item as the current page and does not make it a link", () => {
    render(<Trail />);
    const current = screen.getByText("الأعمال");
    expect(current.getAttribute("aria-current")).toBe("page");
    expect(current.closest("a")).toBeNull();
    expect(document.querySelectorAll("[aria-current]")).toHaveLength(1);
  });

  it("hides the separators from assistive technology", () => {
    const { container } = render(<Trail />);
    const seps = container.querySelectorAll(".msh-breadcrumbs__separator");
    expect(seps).toHaveLength(2);
    seps.forEach((s) => expect(s.getAttribute("aria-hidden")).toBe("true"));
  });

  it("sanitises link URLs", () => {
    render(
      <Breadcrumbs label="x">
        <BreadcrumbItem href="javascript:alert(1)">رابط</BreadcrumbItem>
        <BreadcrumbItem>الحالية</BreadcrumbItem>
      </Breadcrumbs>,
    );
    expect(screen.getByText("رابط").hasAttribute("href")).toBe(false);
  });

  it("does not fold without expandLabel, however long the trail", () => {
    render(<Trail count={6} />);
    expect(screen.getAllByRole("listitem")).toHaveLength(6);
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("folds the middle behind a named button and reveals everything in place", async () => {
    const user = userEvent.setup();
    render(<Trail count={6} expandLabel="إظهار المسار كاملًا" />);
    // first, the fold, then the last three: 4 pages plus the button
    expect(screen.getAllByRole("listitem")).toHaveLength(5);
    expect(screen.queryByText("الأعمال")).toBeNull();
    const more = screen.getByRole("button", { name: "إظهار المسار كاملًا" });
    await user.click(more);
    expect(screen.getAllByRole("listitem")).toHaveLength(6);
    expect(screen.queryByRole("button")).toBeNull();
    expect(document.activeElement).toBe(screen.getByRole("link", { name: "الخدمات" }));
  });

  it("keeps a trail at the limit unfolded", () => {
    render(<Trail count={5} expandLabel="إظهار" />);
    expect(screen.getAllByRole("listitem")).toHaveLength(5);
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("has no axe violations in Arabic, folded", async () => {
    const { container } = render(
      <div dir="rtl" lang="ar">
        <Trail count={6} expandLabel="إظهار المسار كاملًا" />
      </div>,
    );
    expect(await violations(container)).toEqual([]);
  });
});
