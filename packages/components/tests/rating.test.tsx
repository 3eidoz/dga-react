import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axe from "axe-core";
import { I18nProvider } from "react-aria-components";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Rating, RatingDisplay, type RatingProps } from "../src/index.js";

afterEach(cleanup);

async function violations(node: Element) {
  const result = await axe.run(node, {
    rules: { "color-contrast": { enabled: false }, region: { enabled: false } },
  });
  return result.violations.map((v) => v.id);
}

const starLabel = "{value} of {max}";

function setup(props: Partial<RatingProps> = {}) {
  return render(<Rating label="Rate it" starLabel={starLabel} name="score" {...props} />);
}

describe("Rating", () => {
  it("is a named group of radios, one per star, each named by starLabel", async () => {
    const { container } = setup();
    expect(screen.getByRole("radiogroup", { name: "Rate it" })).toBeTruthy();
    expect(screen.getAllByRole("radio")).toHaveLength(5);
    expect(screen.getByRole("radio", { name: "3 of 5" })).toBeTruthy();
    expect(await violations(container)).toEqual([]);
  });

  it("honors max and aria-label without a visible label", () => {
    render(<Rating aria-label="Score" max={3} starLabel={starLabel} />);
    expect(screen.getByRole("radiogroup", { name: "Score" })).toBeTruthy();
    expect(screen.getAllByRole("radio")).toHaveLength(3);
  });

  it("selects on click, reports a number and fills the stars up to it", async () => {
    const onChange = vi.fn();
    const { container } = setup({ onChange });
    await userEvent.click(screen.getByRole("radio", { name: "4 of 5" }));
    expect(onChange).toHaveBeenCalledWith(4);
    expect(container.querySelectorAll("[data-filled]")).toHaveLength(4);
    expect(screen.getByRole<HTMLInputElement>("radio", { name: "4 of 5" }).checked).toBe(true);
  });

  it("moves with the arrow keys and submits the value under name", async () => {
    const { container } = setup({ defaultValue: 2 });
    await userEvent.tab();
    expect(document.activeElement).toBe(screen.getByRole("radio", { name: "2 of 5" }));
    await userEvent.keyboard("{ArrowRight}");
    expect(screen.getByRole<HTMLInputElement>("radio", { name: "3 of 5" }).checked).toBe(true);
    expect(container.querySelectorAll("[data-filled]")).toHaveLength(3);
    expect(container.querySelector<HTMLInputElement>('input[name="score"]:checked')?.value).toBe("3");
  });

  it("follows the page direction: ArrowLeft moves forward in Arabic", async () => {
    render(
      <I18nProvider locale="ar-SA">
        <Rating label="قيّم" starLabel={starLabel} defaultValue={2} />
      </I18nProvider>,
    );
    await userEvent.tab();
    await userEvent.keyboard("{ArrowLeft}");
    expect(screen.getByRole<HTMLInputElement>("radio", { name: "3 of 5" }).checked).toBe(true);
  });

  it("fills up to the hovered star for a mouse and returns on leave", async () => {
    const { container } = setup({ defaultValue: 1 });
    const stars = () => container.querySelectorAll("[data-filled]").length;
    const target = container.querySelectorAll(".msh-rating__item")[3]!;
    await userEvent.hover(target);
    expect(stars()).toBe(4);
    await userEvent.unhover(target);
    expect(stars()).toBe(1);
  });

  it("is controlled when value is given, and a disabled group cannot change", async () => {
    const onChange = vi.fn();
    setup({ value: 2, onChange });
    await userEvent.click(screen.getByRole("radio", { name: "5 of 5" }));
    expect(onChange).toHaveBeenCalledWith(5);
    expect(screen.getByRole<HTMLInputElement>("radio", { name: "2 of 5" }).checked).toBe(true);
    cleanup();
    const again = vi.fn();
    setup({ isDisabled: true, onChange: again });
    await userEvent.click(screen.getByRole("radio", { name: "5 of 5" }));
    expect(again).not.toHaveBeenCalled();
  });

  it("renders on the server with the stars unfilled", () => {
    const html = renderToString(<Rating label="Rate it" starLabel={starLabel} />);
    expect(html).toContain("msh-rating");
    expect(html).not.toContain("data-filled");
  });
});

describe("RatingDisplay", () => {
  it("is one image with a text label and no focusable parts", async () => {
    const { container } = render(<RatingDisplay value={4} label="4 out of 5" />);
    expect(screen.getByRole("img", { name: "4 out of 5" })).toBeTruthy();
    expect(container.querySelectorAll(".msh-rating-display__fill")).toHaveLength(4);
    expect(container.querySelector("[tabindex], input, button")).toBeNull();
    expect(await violations(container)).toEqual([]);
  });

  it("rounds to halves and marks the half star", () => {
    const { container } = render(<RatingDisplay value={3.3} label="x" />);
    expect(container.querySelectorAll(".msh-rating-display__fill")).toHaveLength(4);
    expect(container.querySelectorAll("[data-half]")).toHaveLength(1);
    cleanup();
    const high = render(<RatingDisplay value={9} max={3} label="x" />);
    expect(high.container.querySelectorAll(".msh-rating-display__fill")).toHaveLength(3);
    expect(high.container.querySelectorAll("[data-half]")).toHaveLength(0);
  });

  it("renders on the server", () => {
    expect(renderToString(<RatingDisplay value={2.5} label="2.5 out of 5" />)).toContain('role="img"');
  });
});
