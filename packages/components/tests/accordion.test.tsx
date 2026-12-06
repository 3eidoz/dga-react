import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axe from "axe-core";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Accordion, AccordionItem } from "../src/index.js";

afterEach(cleanup);

async function violations(node: Element) {
  const result = await axe.run(node, {
    rules: { "color-contrast": { enabled: false }, region: { enabled: false } },
  });
  return result.violations.map((v) => v.id);
}

function Faq(props: Partial<React.ComponentProps<typeof Accordion>> = {}) {
  return (
    <Accordion {...props}>
      <AccordionItem id="a" level={3} title="كيف أجدد التصريح؟">
        من صفحة الخدمة.
      </AccordionItem>
      <AccordionItem id="b" level={3} title="ما المستندات؟">
        السجل التجاري.
      </AccordionItem>
      <AccordionItem id="c" level={3} title="غير متاح" isDisabled>
        متوقفة.
      </AccordionItem>
    </Accordion>
  );
}
const trigger = (name: string) => screen.getByRole("button", { name });

describe("Accordion", () => {
  it("renders each title as a button inside a heading of the requested level", () => {
    render(<Faq />);
    const heading = screen.getByRole("heading", { level: 3, name: "كيف أجدد التصريح؟" });
    expect(heading.querySelector("button")).toBe(trigger("كيف أجدد التصريح؟"));
    expect(trigger("كيف أجدد التصريح؟").getAttribute("aria-expanded")).toBe("false");
  });

  it("opens on click and on Enter and Space, and links the button to its panel", async () => {
    const user = userEvent.setup();
    render(<Faq />);
    const a = trigger("كيف أجدد التصريح؟");
    await user.click(a);
    expect(a.getAttribute("aria-expanded")).toBe("true");
    const panel = document.getElementById(a.getAttribute("aria-controls")!);
    expect(panel?.textContent).toContain("من صفحة الخدمة.");
    await user.click(a);
    expect(a.getAttribute("aria-expanded")).toBe("false");
    a.focus();
    await user.keyboard("{Enter}");
    expect(a.getAttribute("aria-expanded")).toBe("true");
    await user.keyboard(" ");
    expect(a.getAttribute("aria-expanded")).toBe("false");
  });

  it("keeps one item open by default and several with allowsMultipleExpanded", async () => {
    const user = userEvent.setup();
    const { unmount } = render(<Faq />);
    await user.click(trigger("كيف أجدد التصريح؟"));
    await user.click(trigger("ما المستندات؟"));
    expect(trigger("كيف أجدد التصريح؟").getAttribute("aria-expanded")).toBe("false");
    expect(trigger("ما المستندات؟").getAttribute("aria-expanded")).toBe("true");
    unmount();
    render(<Faq allowsMultipleExpanded />);
    await user.click(trigger("كيف أجدد التصريح؟"));
    await user.click(trigger("ما المستندات؟"));
    expect(trigger("كيف أجدد التصريح؟").getAttribute("aria-expanded")).toBe("true");
    expect(trigger("ما المستندات؟").getAttribute("aria-expanded")).toBe("true");
  });

  it("supports default and controlled expansion", async () => {
    const user = userEvent.setup();
    const { unmount } = render(<Faq defaultExpandedKeys={["b"]} />);
    expect(trigger("ما المستندات؟").getAttribute("aria-expanded")).toBe("true");
    unmount();
    const onChange = vi.fn();
    render(<Faq expandedKeys={["a"]} onExpandedChange={onChange} />);
    expect(trigger("كيف أجدد التصريح؟").getAttribute("aria-expanded")).toBe("true");
    await user.click(trigger("ما المستندات؟"));
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(trigger("ما المستندات؟").getAttribute("aria-expanded")).toBe("false");
  });

  it("does not open a disabled item", async () => {
    const user = userEvent.setup();
    render(<Faq />);
    const c = trigger("غير متاح");
    expect((c as HTMLButtonElement).disabled).toBe(true);
    await user.click(c);
    expect(c.getAttribute("aria-expanded")).toBe("false");
  });

  it("maps size, flush and icon position to the style contract", () => {
    const { container } = render(<Faq size="lg" flush iconPosition="start" />);
    const root = container.querySelector(".msh-accordion") as HTMLElement;
    expect(root.dataset.size).toBe("lg");
    expect(root.dataset.flush).toBe("true");
    expect(root.dataset.icon).toBe("start");
    const defaults = render(<Faq />).container.querySelector(".msh-accordion") as HTMLElement;
    expect(defaults.dataset.size).toBe("md");
    expect(defaults.hasAttribute("data-flush")).toBe(false);
    expect(defaults.dataset.icon).toBe("end");
  });

  it("has no axe violations in Arabic, collapsed and expanded", async () => {
    const { container } = render(
      <div dir="rtl" lang="ar">
        <Faq defaultExpandedKeys={["a"]} />
      </div>,
    );
    expect(await violations(container)).toEqual([]);
  });
});
