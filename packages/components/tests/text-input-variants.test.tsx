import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axe from "axe-core";
import { createRef } from "react";
import { afterEach, describe, expect, it } from "vitest";
import { TextInput } from "../src/index.js";

afterEach(cleanup);

async function violations(node: Element) {
  const result = await axe.run(node, {
    rules: { "color-contrast": { enabled: false }, region: { enabled: false } },
  });
  return result.violations.map((v) => v.id);
}

describe("TextInput appearance and addons", () => {
  it("keeps the single-element structure when no addon or icon is used", () => {
    const { container } = render(<TextInput label="الاسم" />);
    expect(container.querySelector(".msh-field__control")).toBeNull();
    expect(container.querySelector(".msh-field > .msh-field__input")).not.toBeNull();
    expect(container.querySelector(".msh-field")?.hasAttribute("data-appearance")).toBe(false);
  });

  it("maps appearance to a data attribute", () => {
    const { container } = render(
      <>
        <TextInput label="أ" appearance="filled-darker" />
        <TextInput label="ب" appearance="filled-lighter" />
        <TextInput label="ج" appearance="outline" />
      </>,
    );
    const fields = [...container.querySelectorAll<HTMLElement>(".msh-field")];
    expect(fields.map((f) => f.dataset.appearance)).toEqual(["filled-darker", "filled-lighter", undefined]);
  });

  it("wraps the input and orders start addon, icon, input and end addon", () => {
    const { container } = render(
      <TextInput label="الجوال" addonStart="+966" addonEnd="ر.س" startIcon={<svg data-testid="i" />} />,
    );
    const control = container.querySelector(".msh-field__control")!;
    const kinds = [...control.children].map(
      (c) => c.className.split(" ")[0] + ":" + (c.getAttribute("data-position") ?? ""),
    );
    expect(kinds).toEqual([
      "msh-field__addon:start",
      "msh-field__icon:",
      "msh-field__input:",
      "msh-field__addon:end",
    ]);
  });

  it("hides addons and the icon from assistive technology and keeps the label as the name", () => {
    const { container } = render(
      <TextInput label="المبلغ" addonStart="+966" addonEnd="ر.س" startIcon={<svg />} />,
    );
    container
      .querySelectorAll(".msh-field__addon, .msh-field__icon")
      .forEach((el) => expect(el.getAttribute("aria-hidden")).toBe("true"));
    expect(screen.getByRole("textbox", { name: "المبلغ" })).toBeTruthy();
  });

  it("isolates addon text so its direction comes from the text, not the page", () => {
    const { container } = render(<TextInput label="الجوال" addonStart="+966" addonEnd="ر.س" />);
    const addons = [...container.querySelectorAll(".msh-field__addon")];
    expect(addons.map((a) => a.firstElementChild?.tagName)).toEqual(["BDI", "BDI"]);
    expect(addons.map((a) => a.textContent)).toEqual(["+966", "ر.س"]);
    // The addon itself keeps the page direction, so its divider stays next to the value.
    addons.forEach((a) => expect(a.hasAttribute("dir")).toBe(false));
  });

  it("still forwards the ref to the input and accepts typing", async () => {
    const ref = createRef<HTMLInputElement>();
    render(<TextInput ref={ref} label="الجوال" addonStart="+966" />);
    expect(ref.current).toBe(screen.getByRole("textbox"));
    await userEvent.type(ref.current!, "512345678");
    expect(ref.current!.value).toBe("512345678");
  });

  it("keeps the invalid state and message with addons", () => {
    const { container } = render(
      <TextInput label="الجوال" addonStart="+966" isInvalid errorMessage="رقم غير صحيح" />,
    );
    expect(container.querySelector(".msh-field")?.hasAttribute("data-invalid")).toBe(true);
    const input = screen.getByRole("textbox");
    expect(input.getAttribute("aria-invalid")).toBe("true");
    expect(
      document.getElementById(input.getAttribute("aria-describedby")!.split(" ")[0]!)?.textContent,
    ).toContain("رقم غير صحيح");
  });

  it("has no axe violations in Arabic with every option", async () => {
    const { container } = render(
      <div dir="rtl" lang="ar">
        <TextInput
          label="الجوال"
          addonStart="+966"
          appearance="filled-darker"
          type="tel"
          inputDirection="ltr"
        />
        <TextInput label="المبلغ" addonEnd="ر.س" startIcon={<svg />} appearance="filled-lighter" />
      </div>,
    );
    expect(await violations(container)).toEqual([]);
  });
});
