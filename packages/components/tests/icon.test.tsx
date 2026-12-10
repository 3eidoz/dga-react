import { cleanup, render, screen } from "@testing-library/react";
import axe from "axe-core";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it } from "vitest";
import { Icon, type IconData } from "../src/index.js";

afterEach(cleanup);

const arrow: IconData = {
  width: 24,
  height: 24,
  directional: true,
  paths: [{ d: "M1 1L2 2Z", evenodd: true }],
};
const flag: IconData = {
  width: 24,
  height: 24,
  paths: [{ d: "M0 0L1 1Z", fill: "#00ff00", opacity: 0.5 }],
};

describe("Icon", () => {
  it("is hidden from assistive technology when it has no label", async () => {
    const { container } = render(<Icon icon={arrow} />);
    const svg = container.querySelector("svg")!;
    expect(svg.getAttribute("aria-hidden")).toBe("true");
    expect(svg.getAttribute("role")).toBeNull();
    expect(svg.getAttribute("focusable")).toBe("false");
    const result = await axe.run(container);
    expect(result.violations).toEqual([]);
  });

  it("is an image with a name when it has a label", async () => {
    const { container } = render(<Icon icon={arrow} label="Back" />);
    expect(screen.getByRole("img", { name: "Back" })).toBeTruthy();
    expect(container.querySelector("svg")!.hasAttribute("aria-hidden")).toBe(false);
    const result = await axe.run(container);
    expect(result.violations).toEqual([]);
  });

  it("follows the text color and keeps the colors of a multicolor icon", () => {
    const { container } = render(
      <>
        <Icon icon={arrow} />
        <Icon icon={flag} />
      </>,
    );
    const [mono, multi] = [...container.querySelectorAll("svg")];
    expect(mono!.getAttribute("fill")).toBe("currentColor");
    expect(mono!.querySelector("path")!.getAttribute("fill")).toBeNull();
    expect(mono!.querySelector("path")!.getAttribute("fill-rule")).toBe("evenodd");
    expect(multi!.querySelector("path")!.getAttribute("fill")).toBe("#00ff00");
    expect(multi!.querySelector("path")!.getAttribute("opacity")).toBe("0.5");
  });

  it("mirrors only directional icons by default, and the mirror prop overrides it", () => {
    const { container } = render(
      <>
        <Icon icon={arrow} />
        <Icon icon={flag} />
        <Icon icon={flag} mirror />
        <Icon icon={arrow} mirror={false} />
      </>,
    );
    const flags = [...container.querySelectorAll("svg")].map((s) => s.hasAttribute("data-mirror"));
    expect(flags).toEqual([true, false, true, false]);
  });

  it("sets the size through a variable", () => {
    const { container } = render(
      <>
        <Icon icon={arrow} size={32} />
        <Icon icon={arrow} size="2rem" />
      </>,
    );
    const [px, rem] = [...container.querySelectorAll("svg")];
    expect(px!.style.getPropertyValue("--msh-icon-size")).toBe("32px");
    expect(rem!.style.getPropertyValue("--msh-icon-size")).toBe("2rem");
  });

  it("renders on the server", () => {
    expect(renderToString(<Icon icon={arrow} label="x" />)).toContain('viewBox="0 0 24 24"');
  });
});
