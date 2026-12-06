import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import axe from "axe-core";
import { afterEach, describe, expect, it } from "vitest";
import { CardContent, CardTitle, ExpandableCard, SelectableCard } from "../src/index.js";

afterEach(cleanup);

async function violations(node: Element) {
  const result = await axe.run(node, {
    rules: { "color-contrast": { enabled: false }, region: { enabled: false } },
  });
  return result.violations.map((v) => v.id);
}

const expandable = (props = {}) => (
  <ExpandableCard toggleLabel="عرض التفاصيل" details={<p>المستندات المطلوبة</p>} {...props}>
    <CardContent>
      <CardTitle level={3}>تجديد التصريح</CardTitle>
    </CardContent>
  </ExpandableCard>
);

describe("ExpandableCard", () => {
  it("starts collapsed, names the toggle and reports its state", () => {
    render(expandable());
    const toggle = screen.getByRole("button", { name: "عرض التفاصيل" });
    expect(toggle.getAttribute("aria-expanded")).toBe("false");
    expect(toggle.getAttribute("aria-controls")).toBeTruthy();
  });

  it("opens and closes the panel with the toggle", () => {
    render(expandable());
    const toggle = screen.getByRole("button", { name: "عرض التفاصيل" });
    fireEvent.click(toggle);
    expect(toggle.getAttribute("aria-expanded")).toBe("true");
    expect(screen.getByText("المستندات المطلوبة")).toBeTruthy();
    fireEvent.click(toggle);
    expect(toggle.getAttribute("aria-expanded")).toBe("false");
  });

  it("puts the toggle before the panel in the DOM", () => {
    const { container } = render(expandable({ defaultExpanded: true }));
    const toggle = container.querySelector(".msh-card__toggle")!;
    const panel = container.querySelector(".msh-card__panel")!;
    expect(toggle.compareDocumentPosition(panel) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it("has no axe violations in Arabic", async () => {
    document.documentElement.lang = "ar-SA";
    document.documentElement.dir = "rtl";
    const { container } = render(expandable({ defaultExpanded: true }));
    expect(await violations(container)).toEqual([]);
  });
});

describe("SelectableCard", () => {
  it("is one checkbox named by the title and described by the description", () => {
    render(<SelectableCard title="تجديد التصريح" description="ثلاثة أيام عمل" />);
    const box = screen.getByRole("checkbox", { name: "تجديد التصريح" });
    expect(box.getAttribute("aria-describedby")).toBeTruthy();
    expect(box.hasAttribute("checked") || (box as HTMLInputElement).checked).toBe(false);
  });

  it("toggles on click, uncontrolled and with a default", () => {
    render(<SelectableCard title="أ" defaultSelected />);
    const box = screen.getByRole("checkbox", { name: "أ" }) as HTMLInputElement;
    expect(box.checked).toBe(true);
    fireEvent.click(box);
    expect(box.checked).toBe(false);
  });

  it("can be disabled", () => {
    render(<SelectableCard title="أ" isDisabled />);
    expect((screen.getByRole("checkbox", { name: "أ" }) as HTMLInputElement).disabled).toBe(true);
  });

  it("has no axe violations in Arabic", async () => {
    document.documentElement.lang = "ar-SA";
    document.documentElement.dir = "rtl";
    const { container } = render(<SelectableCard title="تجديد التصريح" description="ثلاثة أيام عمل" />);
    expect(await violations(container)).toEqual([]);
  });
});
