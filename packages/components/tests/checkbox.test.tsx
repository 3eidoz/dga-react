import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axe from "axe-core";
import { createRef, useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Checkbox, CheckboxGroup } from "../src/index.js";

afterEach(cleanup);

async function violations(node: Element) {
  const result = await axe.run(node, {
    rules: { "color-contrast": { enabled: false }, region: { enabled: false } },
  });
  return result.violations.map((v) => v.id);
}

const described = (el: Element) =>
  (el.getAttribute("aria-describedby") ?? "")
    .split(" ")
    .map((id) => document.getElementById(id)?.textContent);

describe("Checkbox", () => {
  it("is named by its children, toggles with Space and exposes the style contract", async () => {
    const onChange = vi.fn();
    const { container } = render(<Checkbox onChange={onChange}>أوافق على الشروط</Checkbox>);
    const box = screen.getByRole<HTMLInputElement>("checkbox", { name: "أوافق على الشروط" });
    await userEvent.tab();
    expect(document.activeElement).toBe(box);
    await userEvent.keyboard(" ");
    expect(box.checked).toBe(true);
    expect(onChange).toHaveBeenLastCalledWith(true);
    const root = container.querySelector(".msh-checkbox")!;
    expect(root.getAttribute("data-size")).toBe("md");
    expect(root.getAttribute("data-variant")).toBe("primary");
    expect(container.querySelector(".msh-checkbox__control")!.hasAttribute("data-selected")).toBe(true);
    expect(await violations(container)).toEqual([]);
  });

  it("wires description and error, and forwards the ref to the input", async () => {
    const ref = createRef<HTMLInputElement>();
    const { container } = render(
      <Checkbox ref={ref} description="مطلوب للمتابعة" errorMessage="يجب الموافقة" isInvalid isRequired>
        أوافق
      </Checkbox>,
    );
    const box = screen.getByRole("checkbox", { name: "أوافق" });
    expect(ref.current).toBe(box);
    expect(box.getAttribute("aria-invalid")).toBe("true");
    expect(box.getAttribute("aria-required")).toBe("true");
    expect(described(box)).toEqual(expect.arrayContaining(["مطلوب للمتابعة", "يجب الموافقة"]));
    expect(await violations(container)).toEqual([]);
  });

  it("shows the mixed state", () => {
    const { container } = render(<Checkbox isIndeterminate>All</Checkbox>);
    expect(screen.getByRole<HTMLInputElement>("checkbox").indeterminate).toBe(true);
    expect(container.querySelector(".msh-checkbox__control")!.hasAttribute("data-indeterminate")).toBe(true);
  });

  it("works controlled, and does not change when read-only or disabled", async () => {
    function Controlled() {
      const [on, setOn] = useState(false);
      return (
        <>
          <Checkbox isSelected={on} onChange={setOn}>
            Controlled
          </Checkbox>
          <output>{String(on)}</output>
        </>
      );
    }
    render(
      <>
        <Controlled />
        <Checkbox isReadOnly defaultSelected>
          Locked
        </Checkbox>
        <Checkbox isDisabled>Off</Checkbox>
      </>,
    );
    for (const name of ["Controlled", "Locked", "Off"])
      await userEvent.click(screen.getByRole("checkbox", { name }));
    expect(screen.getByRole("status").textContent).toBe("true");
    expect(screen.getByRole<HTMLInputElement>("checkbox", { name: "Locked" }).checked).toBe(true);
    expect(screen.getByRole<HTMLInputElement>("checkbox", { name: "Off" }).checked).toBe(false);
  });
});

describe("CheckboxGroup", () => {
  it("names the group, collects values for forms and wires the error", async () => {
    const onChange = vi.fn();
    const { container } = render(
      <form>
        <CheckboxGroup
          label="قنوات التواصل"
          description="اختر قناة أو أكثر"
          errorMessage="اختر قناة واحدة على الأقل"
          isInvalid
          name="channel"
          onChange={onChange}
        >
          <Checkbox value="sms">رسالة نصية</Checkbox>
          <Checkbox value="email">بريد إلكتروني</Checkbox>
        </CheckboxGroup>
      </form>,
    );
    const group = screen.getByRole("group", { name: "قنوات التواصل" });
    expect(described(group)).toEqual(
      expect.arrayContaining(["اختر قناة أو أكثر", "اختر قناة واحدة على الأقل"]),
    );
    await userEvent.click(screen.getByRole("checkbox", { name: "رسالة نصية" }));
    await userEvent.click(screen.getByRole("checkbox", { name: "بريد إلكتروني" }));
    expect(onChange).toHaveBeenLastCalledWith(["sms", "email"]);
    expect(new FormData(container.querySelector("form")!).getAll("channel")).toEqual(["sms", "email"]);
    expect(await violations(container)).toEqual([]);
  });

  it("keeps native validation for its items when the group asks for it", () => {
    render(
      <CheckboxGroup label="Channels" validationBehavior="native" isRequired>
        <Checkbox value="a">A</Checkbox>
      </CheckboxGroup>,
    );
    expect(screen.getByRole<HTMLInputElement>("checkbox").required).toBe(true);
  });
});

describe("CheckboxGroup validation", () => {
  it("does not apply native validation to items by default", () => {
    const { container } = render(
      <form>
        <CheckboxGroup label="G" isRequired errorMessage="ERR">
          <Checkbox value="a">A</Checkbox>
        </CheckboxGroup>
      </form>,
    );
    expect(screen.getByRole<HTMLInputElement>("checkbox").required).toBe(false);
    expect(container.querySelector("form")!.checkValidity()).toBe(true);
    expect(screen.queryByText("ERR")).toBeNull();
  });

  it("shows and wires the error message of a single invalid item", async () => {
    const { container } = render(
      <CheckboxGroup label="G">
        <Checkbox value="a" isInvalid description="DESC" errorMessage="ITEMERR">
          A
        </Checkbox>
        <Checkbox value="b">B</Checkbox>
      </CheckboxGroup>,
    );
    expect(described(screen.getByRole("checkbox", { name: "A" }))).toEqual(
      expect.arrayContaining(["DESC", "ITEMERR"]),
    );
    expect(screen.getAllByText("ITEMERR")).toHaveLength(1);
    expect(await violations(container)).toEqual([]);
  });

  it("marks a required checkbox visibly without changing its name", () => {
    const { container } = render(<Checkbox isRequired>Accept</Checkbox>);
    expect(screen.getByRole("checkbox", { name: "Accept" })).toBeTruthy();
    expect(container.querySelector(".msh-field__required")).not.toBeNull();
  });
});
