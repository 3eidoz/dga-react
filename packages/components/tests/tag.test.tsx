import { cleanup, render, screen } from "@testing-library/react";
import axe from "axe-core";
import { createRef } from "react";
import { afterEach, describe, expect, it } from "vitest";
import { Tag } from "../src/index.js";

afterEach(cleanup);

async function violations(node: Element) {
  const result = await axe.run(node, {
    rules: { "color-contrast": { enabled: false }, region: { enabled: false } },
  });
  return result.violations.map((v) => v.id);
}

const tagOf = (text: string) => screen.getByText(text).closest(".msh-tag") as HTMLElement;

describe("Tag", () => {
  it("renders a non-interactive span with defaults", () => {
    render(<Tag>مقبول</Tag>);
    const tag = tagOf("مقبول");
    expect(tag.tagName).toBe("SPAN");
    expect(tag.dataset.tone).toBe("neutral");
    expect(tag.dataset.size).toBe("md");
    expect(tag.hasAttribute("data-outline")).toBe(false);
    expect(tag.hasAttribute("data-rounded")).toBe(false);
    expect(tag.hasAttribute("tabindex")).toBe(false);
    expect(tag.hasAttribute("role")).toBe(false);
  });

  it("maps props to the style contract", () => {
    render(
      <Tag tone="danger" size="xs" outline rounded className="mine">
        Rejected
      </Tag>,
    );
    const tag = tagOf("Rejected");
    expect(tag.dataset.tone).toBe("danger");
    expect(tag.dataset.size).toBe("xs");
    expect(tag.dataset.outline).toBe("true");
    expect(tag.dataset.rounded).toBe("true");
    expect(tag.classList.contains("msh-tag")).toBe(true);
    expect(tag.classList.contains("mine")).toBe(true);
  });

  it("hides decorative icons and keeps the text readable", () => {
    render(
      <Tag startIcon={<svg data-testid="s" />} endIcon={<svg data-testid="e" />}>
        Draft
      </Tag>,
    );
    for (const id of ["s", "e"]) {
      expect(screen.getByTestId(id).closest(".msh-tag__icon")?.getAttribute("aria-hidden")).toBe("true");
    }
    expect(tagOf("Draft").textContent).toBe("Draft");
  });

  it("gives an icon-only tag a text name for assistive technology", () => {
    render(<Tag icon={<svg data-testid="i" />} label="Approved" />);
    const tag = tagOf("Approved");
    expect(tag.dataset.iconOnly).toBe("true");
    expect(screen.getByText("Approved").classList.contains("msh-visually-hidden")).toBe(true);
    expect(screen.getByTestId("i").closest(".msh-tag__icon")?.getAttribute("aria-hidden")).toBe("true");
  });

  it("forwards the ref and native attributes", () => {
    const ref = createRef<HTMLSpanElement>();
    render(
      <Tag ref={ref} id="status" lang="ar">
        مسودة
      </Tag>,
    );
    expect(ref.current).toBeInstanceOf(HTMLSpanElement);
    expect(ref.current?.id).toBe("status");
    expect(ref.current?.lang).toBe("ar");
  });

  it("has no axe violations in Arabic", async () => {
    const { container } = render(
      <div dir="rtl" lang="ar">
        <Tag tone="success">مقبول</Tag>
        <Tag tone="info" icon={<svg />} label="طلب جديد" />
      </div>,
    );
    expect(await violations(container)).toEqual([]);
  });
});
