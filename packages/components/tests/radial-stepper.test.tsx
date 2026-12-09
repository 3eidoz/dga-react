import { cleanup, render, screen } from "@testing-library/react";
import axe from "axe-core";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it } from "vitest";
import { RadialStepper } from "../src/index.js";

afterEach(cleanup);

async function violations(node: Element) {
  const result = await axe.run(node, {
    rules: { "color-contrast": { enabled: false }, region: { enabled: false } },
  });
  return result.violations.map((v) => v.id);
}

const arcOf = (c: HTMLElement) => c.querySelector(".msh-radial__arc") as SVGElement;

describe("RadialStepper", () => {
  it("prints the position as text and hides the ring from assistive technology", () => {
    const { container } = render(
      <RadialStepper current={2} total={4} progressText="٢ من ٤" title="المستندات" />,
    );
    expect(screen.getByText("٢ من ٤")).toBeTruthy();
    expect(screen.getByText("المستندات")).toBeTruthy();
    expect(container.querySelector("svg")?.getAttribute("aria-hidden")).toBe("true");
    expect(container.querySelector("[role], a, button, [tabindex]")).toBeNull();
  });

  it("draws the arc from current over total and clamps out of range values", () => {
    const { container, rerender } = render(
      <RadialStepper current={1} total={4} progressText="1" title="A" />,
    );
    expect(arcOf(container).getAttribute("stroke-dasharray")).toBe("25 100");
    rerender(<RadialStepper current={9} total={4} progressText="9" title="A" />);
    expect(arcOf(container).getAttribute("stroke-dasharray")).toBe("100 100");
    rerender(<RadialStepper current={0} total={0} progressText="0" title="A" />);
    expect(arcOf(container).getAttribute("stroke-dasharray")).toBe("0 100");
  });

  it("renders description and next only when given", () => {
    const { container, rerender } = render(
      <RadialStepper current={1} total={2} progressText="1" title="A" />,
    );
    expect(container.querySelector(".msh-radial__description")).toBeNull();
    expect(container.querySelector(".msh-radial__next")).toBeNull();
    rerender(<RadialStepper current={1} total={2} progressText="1" title="A" description="D" next="N" />);
    expect(container.querySelector(".msh-radial__description")?.textContent).toBe("D");
    expect(container.querySelector(".msh-radial__next")?.textContent).toBe("N");
  });

  it("maps size, tone and onColor, forwards the ref and merges className", () => {
    const ref = createRef<HTMLDivElement>();
    render(
      <RadialStepper
        ref={ref}
        current={1}
        total={2}
        progressText="1"
        title="A"
        size={120}
        tone="neutral"
        onColor
        className="mine"
      />,
    );
    expect(ref.current?.dataset.size).toBe("120");
    expect(ref.current?.dataset.tone).toBe("neutral");
    expect(ref.current?.dataset.onColor).toBe("true");
    expect(ref.current?.classList.contains("mine")).toBe(true);
  });

  it("renders on the server", () => {
    const html = renderToString(<RadialStepper current={2} total={4} progressText="2 of 4" title="Docs" />);
    expect(html).toContain("2 of 4");
    expect(html).toContain("msh-radial__arc");
  });

  it("has no axe violations", async () => {
    const { container } = render(
      <RadialStepper current={2} total={4} progressText="2 of 4" title="Docs" description="D" next="N" />,
    );
    expect(await violations(container)).toEqual([]);
  });
});
