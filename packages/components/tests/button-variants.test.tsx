import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axe from "axe-core";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Button } from "../src/index.js";

afterEach(cleanup);

async function violations(node: Element) {
  const result = await axe.run(node, {
    rules: { "color-contrast": { enabled: false }, region: { enabled: false } },
  });
  return result.violations.map((v) => v.id);
}

describe("Button variants, icons and selection", () => {
  it("accepts the new styles and the on-color modifier", () => {
    render(
      <>
        <Button variant="secondary-solid">أ</Button>
        <Button variant="transparent" onColor>
          ب
        </Button>
      </>,
    );
    expect(screen.getByText("أ").dataset.variant).toBe("secondary-solid");
    const t = screen.getByText("ب");
    expect(t.dataset.variant).toBe("transparent");
    expect(t.dataset.onColor).toBe("true");
    expect(screen.getByText("أ").hasAttribute("data-on-color")).toBe(false);
  });

  it("is an ordinary button until isSelected is given", () => {
    render(<Button>عادي</Button>);
    const plain = screen.getByRole("button", { name: "عادي" });
    expect(plain.hasAttribute("aria-pressed")).toBe(false);
    expect(plain.hasAttribute("data-selected")).toBe(false);
  });

  it("becomes a toggle button with isSelected, true or false", () => {
    const { rerender } = render(<Button isSelected>مفضلة</Button>);
    const on = screen.getByRole("button", { name: "مفضلة" });
    expect(on.getAttribute("aria-pressed")).toBe("true");
    expect(on.dataset.selected).toBe("true");
    rerender(<Button isSelected={false}>مفضلة</Button>);
    const off = screen.getByRole("button", { name: "مفضلة" });
    expect(off.getAttribute("aria-pressed")).toBe("false");
    expect(off.hasAttribute("data-selected")).toBe(false);
  });

  it("hides decorative icons and keeps the label as the name", () => {
    render(
      <Button startIcon={<svg data-testid="s" />} endIcon={<svg data-testid="e" />}>
        إضافة
      </Button>,
    );
    for (const id of ["s", "e"]) {
      expect(screen.getByTestId(id).closest(".msh-button__icon")?.getAttribute("aria-hidden")).toBe("true");
    }
    expect(screen.getByRole("button", { name: "إضافة" })).toBeTruthy();
  });

  it("names an icon-only button from its label", async () => {
    const onClick = vi.fn();
    render(<Button icon={<svg data-testid="i" />} label="إغلاق" onClick={onClick} />);
    const button = screen.getByRole("button", { name: "إغلاق" });
    expect(button.dataset.iconOnly).toBe("true");
    expect(screen.getByText("إغلاق").classList.contains("msh-visually-hidden")).toBe(true);
    expect(screen.getByTestId("i").closest(".msh-button__icon")?.getAttribute("aria-hidden")).toBe("true");
    await userEvent.click(button);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("still blocks activation while pending with icons", async () => {
    const onClick = vi.fn();
    render(
      <Button isPending startIcon={<svg />} onClick={onClick}>
        إرسال
      </Button>,
    );
    await userEvent.click(screen.getByRole("button"));
    expect(onClick).not.toHaveBeenCalled();
  });

  it("has no axe violations in Arabic across the new forms", async () => {
    const { container } = render(
      <div dir="rtl" lang="ar">
        <Button variant="secondary-solid" startIcon={<svg />}>
          حفظ
        </Button>
        <Button variant="transparent" isSelected>
          مفضلة
        </Button>
        <Button icon={<svg />} label="إغلاق" onColor />
      </div>,
    );
    expect(await violations(container)).toEqual([]);
  });
});

describe("Button destructive modifier", () => {
  it("marks every style that supports it and renders nothing by default", () => {
    render(
      <>
        <Button>عادي</Button>
        <Button variant="transparent" destructive>
          حذف
        </Button>
        <Button variant="secondary-outline" destructive onColor>
          حذف
        </Button>
      </>,
    );
    expect(screen.getByRole("button", { name: "عادي" }).hasAttribute("data-destructive")).toBe(false);
    const marked = screen.getAllByRole("button", { name: "حذف" });
    expect(marked).toHaveLength(2);
    for (const button of marked) expect(button.hasAttribute("data-destructive")).toBe(true);
  });

  it("is refused by the type on neutral and danger, and the existing danger variant is unchanged", () => {
    render(
      <>
        {/* @ts-expect-error neutral has no destructive form in Figma */}
        <Button variant="neutral" destructive>
          أ
        </Button>
        {/* @ts-expect-error danger already is the destructive primary */}
        <Button variant="danger" destructive>
          ب
        </Button>
        <Button variant="danger">ج</Button>
      </>,
    );
    expect(screen.getByRole("button", { name: "ج" }).getAttribute("data-variant")).toBe("danger");
    expect(screen.getByRole("button", { name: "ج" }).hasAttribute("data-destructive")).toBe(false);
  });

  it("has no axe violations in Arabic", async () => {
    document.documentElement.lang = "ar-SA";
    document.documentElement.dir = "rtl";
    const { container } = render(
      <Button variant="secondary-solid" destructive>
        حذف الطلب
      </Button>,
    );
    expect(await violations(container)).toEqual([]);
  });
});
