import { cleanup, render } from "@testing-library/react";
import axe from "axe-core";
import { afterEach, describe, expect, it } from "vitest";
import { DropdownInput, DropdownItem, Textarea, TextInput } from "../src/index.js";

afterEach(cleanup);

const field = (c: HTMLElement) => c.querySelector(".msh-field") as HTMLElement;

describe("field appearance", () => {
  it("is outline by default and renders no attribute, for all three fields", () => {
    const { container } = render(
      <>
        <TextInput label="الاسم" />
        <Textarea label="التفاصيل" />
        <DropdownInput label="المدينة" placeholder="اختر">
          <DropdownItem id="a">الرياض</DropdownItem>
        </DropdownInput>
      </>,
    );
    const fields = container.querySelectorAll(".msh-field");
    expect(fields).toHaveLength(3);
    for (const f of fields) expect(f.hasAttribute("data-appearance")).toBe(false);
  });

  it("sets data-appearance on Textarea and DropdownInput", () => {
    const a = render(<Textarea label="التفاصيل" appearance="filled-darker" />);
    expect(field(a.container).dataset.appearance).toBe("filled-darker");
    cleanup();
    const b = render(
      <DropdownInput label="المدينة" placeholder="اختر" appearance="filled-lighter">
        <DropdownItem id="a">الرياض</DropdownItem>
      </DropdownInput>,
    );
    expect(field(b.container).dataset.appearance).toBe("filled-lighter");
  });

  it("has no axe violations in a filled Textarea in Arabic", async () => {
    document.documentElement.lang = "ar-SA";
    document.documentElement.dir = "rtl";
    const { container } = render(<Textarea label="التفاصيل" appearance="filled-lighter" />);
    const result = await axe.run(container, {
      rules: { "color-contrast": { enabled: false }, region: { enabled: false } },
    });
    expect(result.violations.map((v) => v.id)).toEqual([]);
  });
});
