import { cleanup, render, screen } from "@testing-library/react";
import axe from "axe-core";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it } from "vitest";
import { ProgressIndicator, ProgressIndicatorStep } from "../src/index.js";

afterEach(cleanup);

async function violations(node: Element) {
  const result = await axe.run(node, {
    rules: { "color-contrast": { enabled: false }, region: { enabled: false } },
  });
  return result.violations.map((v) => v.id);
}

const sample = (props = {}) => (
  <ProgressIndicator label="الخطوات" {...props}>
    <ProgressIndicatorStep title="الأولى" description="وصف" status="completed" statusLabel="مكتملة" />
    <ProgressIndicatorStep title="الثانية" status="current" statusLabel="الحالية" />
    <ProgressIndicatorStep title="الثالثة" status="upcoming" statusLabel="لم تبدأ" />
  </ProgressIndicator>
);

describe("ProgressIndicator", () => {
  it("renders a named ordered list of steps", () => {
    render(sample());
    const list = screen.getByRole("list", { name: "الخطوات" });
    expect(list.tagName).toBe("OL");
    expect(screen.getAllByRole("listitem")).toHaveLength(3);
    expect(list.dataset.orientation).toBe("horizontal");
    expect(list.dataset.variant).toBe("circles");
  });

  it("marks only the current step with aria-current and says every status in text", () => {
    render(sample());
    const items = screen.getAllByRole("listitem");
    expect(items.map((li) => li.getAttribute("aria-current"))).toEqual([null, "step", null]);
    expect(items[0]?.textContent).toContain("مكتملة");
    expect(items[2]?.textContent).toContain("لم تبدأ");
    expect(items.map((li) => li.dataset.status)).toEqual(["completed", "current", "upcoming"]);
  });

  it("hides the marker from assistive technology and takes no focus", () => {
    const { container } = render(sample());
    for (const marker of container.querySelectorAll(".msh-steps__marker")) {
      expect(marker.getAttribute("aria-hidden")).toBe("true");
    }
    expect(container.querySelector("a, button, [tabindex]")).toBeNull();
  });

  it("maps orientation and variant, forwards refs and merges className", () => {
    const ref = createRef<HTMLOListElement>();
    render(
      <ProgressIndicator ref={ref} label="A" orientation="vertical" variant="dots" className="mine">
        <ProgressIndicatorStep title="One" status="current" statusLabel="Current" />
      </ProgressIndicator>,
    );
    expect(ref.current?.dataset.orientation).toBe("vertical");
    expect(ref.current?.dataset.variant).toBe("dots");
    expect(ref.current?.classList.contains("mine")).toBe(true);
  });

  it("renders on the server", () => {
    const html = renderToString(sample());
    expect(html).toContain('aria-current="step"');
    expect(html).toContain("msh-steps__step");
  });

  it("has no axe violations", async () => {
    const { container } = render(sample({ orientation: "vertical" }));
    expect(await violations(container)).toEqual([]);
  });
});
