import { cleanup, render, screen } from "@testing-library/react";
import axe from "axe-core";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it } from "vitest";
import { ProgressBar } from "../src/index.js";

afterEach(cleanup);

async function violations(node: Element) {
  const result = await axe.run(node, {
    rules: { "color-contrast": { enabled: false }, region: { enabled: false } },
  });
  return result.violations.map((v) => v.id);
}

describe("ProgressBar", () => {
  it("exposes a named progressbar with a range and a value", () => {
    render(<ProgressBar label="رفع الملف" value={40} />);
    const bar = screen.getByRole("progressbar", { name: "رفع الملف" });
    expect(bar.getAttribute("aria-valuemin")).toBe("0");
    expect(bar.getAttribute("aria-valuemax")).toBe("100");
    expect(bar.getAttribute("aria-valuenow")).toBe("40");
    expect(bar.hasAttribute("aria-valuetext")).toBe(false);
  });

  it("clamps the value and honors a custom max", () => {
    render(<ProgressBar label="A" value={150} max={120} />);
    const bar = screen.getByRole("progressbar");
    expect(bar.getAttribute("aria-valuenow")).toBe("120");
    expect(bar.getAttribute("aria-valuemax")).toBe("120");
    expect(bar.firstElementChild?.getAttribute("style")).toContain("100%");
  });

  it("is indeterminate without a value: no aria-valuenow, still named", () => {
    render(<ProgressBar label="Getting ready" />);
    const bar = screen.getByRole("progressbar", { name: "Getting ready" });
    expect(bar.hasAttribute("aria-valuenow")).toBe(false);
    expect(bar.closest(".msh-progress")?.hasAttribute("data-indeterminate")).toBe(true);
  });

  it("passes valueText to assistive technology and prints it inside the large bar only", () => {
    const { rerender } = render(<ProgressBar label="A" value={50} valueText="٥٠٪" size="lg" />);
    expect(screen.getByRole("progressbar").getAttribute("aria-valuetext")).toBe("٥٠٪");
    const inside = document.querySelector(".msh-progress__value");
    expect(inside?.textContent).toBe("٥٠٪");
    expect(inside?.getAttribute("aria-hidden")).toBe("true");
    rerender(<ProgressBar label="A" value={50} valueText="٥٠٪" size="md" />);
    expect(document.querySelector(".msh-progress__value")).toBeNull();
  });

  it("links helper text with aria-describedby and fills the bar for a status", () => {
    render(<ProgressBar label="A" value={30} status="error" helperText="Upload failed" />);
    const bar = screen.getByRole("progressbar");
    const helper = screen.getByText("Upload failed");
    expect(bar.getAttribute("aria-describedby")).toBe(helper.id);
    expect(bar.closest(".msh-progress")?.getAttribute("data-status")).toBe("error");
    expect(bar.firstElementChild?.getAttribute("style")).toContain("100%");
  });

  it("can hide the label visually and keeps it as the name", () => {
    render(<ProgressBar label="Hidden name" labelHidden value={10} />);
    expect(screen.getByText("Hidden name").classList.contains("msh-visually-hidden")).toBe(true);
    expect(screen.getByRole("progressbar", { name: "Hidden name" })).toBeTruthy();
  });

  it("maps size and tone, forwards the ref and merges className", () => {
    const ref = createRef<HTMLDivElement>();
    render(<ProgressBar ref={ref} label="A" value={1} size="sm" tone="neutral" className="mine" />);
    expect(ref.current?.dataset.size).toBe("sm");
    expect(ref.current?.dataset.tone).toBe("neutral");
    expect(ref.current?.classList.contains("mine")).toBe(true);
  });

  it("renders on the server without state or effects", () => {
    const html = renderToString(<ProgressBar label="خادم" value={25} />);
    expect(html).toContain('role="progressbar"');
    expect(html).toContain('aria-valuenow="25"');
  });

  it("has no axe violations in the determinate, indeterminate and status states", async () => {
    const { container } = render(
      <>
        <ProgressBar label="One" value={20} valueText="20%" size="lg" />
        <ProgressBar label="Two" />
        <ProgressBar label="Three" value={100} status="success" helperText="Done" />
      </>,
    );
    expect(await violations(container)).toEqual([]);
  });
});
