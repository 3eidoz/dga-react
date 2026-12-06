import { cleanup, render, screen } from "@testing-library/react";
import axe from "axe-core";
import { createRef } from "react";
import { afterEach, describe, expect, it } from "vitest";
import { Card, CardActions, CardContent, CardIcon, CardMedia, CardTags, CardTitle } from "../src/index.js";

afterEach(cleanup);

async function violations(node: Element) {
  const result = await axe.run(node, {
    rules: { "color-contrast": { enabled: false }, region: { enabled: false } },
  });
  return result.violations.map((v) => v.id);
}

describe("Card", () => {
  it("defaults to a shadow and has no role or tab stop", () => {
    render(<Card data-testid="c">محتوى</Card>);
    const card = screen.getByTestId("c");
    expect(card.tagName).toBe("DIV");
    expect(card.dataset.effect).toBe("shadow");
    expect(card.classList.contains("msh-card")).toBe(true);
    expect(card.hasAttribute("role")).toBe(false);
    expect(card.hasAttribute("tabindex")).toBe(false);
  });

  it("maps the effect, class and native attributes", () => {
    const ref = createRef<HTMLDivElement>();
    render(
      <Card ref={ref} effect="stroke" className="mine" id="x" lang="ar">
        .
      </Card>,
    );
    expect(ref.current?.dataset.effect).toBe("stroke");
    expect(ref.current?.classList.contains("mine")).toBe(true);
    expect(ref.current?.id).toBe("x");
  });

  it("renders the title as the requested heading level", () => {
    render(
      <Card>
        <CardTitle level={4}>عنوان</CardTitle>
      </Card>,
    );
    expect(
      screen.getByRole("heading", { level: 4, name: "عنوان" }).classList.contains("msh-card__title"),
    ).toBe(true);
  });

  it("hides the featured icon from assistive technology and keeps the other parts visible", () => {
    render(
      <Card>
        <CardIcon data-testid="i">
          <svg />
        </CardIcon>
        <CardMedia data-testid="m" />
        <CardContent data-testid="co" />
        <CardTags data-testid="t" />
        <CardActions data-testid="a" />
      </Card>,
    );
    expect(screen.getByTestId("i").getAttribute("aria-hidden")).toBe("true");
    for (const id of ["m", "co", "t", "a"])
      expect(screen.getByTestId(id).hasAttribute("aria-hidden")).toBe(false);
  });

  it("has no axe violations in Arabic with a full composition", async () => {
    const { container } = render(
      <div dir="rtl" lang="ar">
        <Card>
          <CardMedia>
            <img src="data:," alt="واجهة مبنى" />
          </CardMedia>
          <CardContent>
            <CardTitle level={2}>تجديد التصريح</CardTitle>
            <p>قدّم الطلب إلكترونيًا.</p>
          </CardContent>
          <CardActions>
            <button type="button">ابدأ</button>
          </CardActions>
        </Card>
      </div>,
    );
    expect(await violations(container)).toEqual([]);
  });
});
