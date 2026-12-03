import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axe from "axe-core";
import { createRef, useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Alert, Button, TextInput } from "../src/index.js";

afterEach(cleanup);

/** jsdom has no layout engine, so color contrast is checked in the browser tests instead. */
async function violations(node: Element) {
  const result = await axe.run(node, {
    rules: { "color-contrast": { enabled: false }, region: { enabled: false } },
  });
  return result.violations.map((v) => v.id);
}

describe("Button", () => {
  it("defaults to type=button and exposes the style contract", () => {
    render(<Button>إرسال</Button>);
    const button = screen.getByRole("button", { name: "إرسال" });
    expect(button).toHaveProperty("type", "button");
    expect(button.className).toBe("msh-button");
    expect(button.getAttribute("data-variant")).toBe("primary");
    expect(button.getAttribute("data-size")).toBe("lg");
  });

  it("is operable with Enter and Space", async () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Send</Button>);
    await userEvent.tab();
    await userEvent.keyboard("{Enter}");
    await userEvent.keyboard(" ");
    expect(onClick).toHaveBeenCalledTimes(2);
  });

  it("blocks activation and form submission while pending but stays focusable", async () => {
    const onClick = vi.fn();
    const onSubmit = vi.fn((e: { preventDefault(): void }) => e.preventDefault());
    render(
      <form onSubmit={onSubmit}>
        <Button type="submit" isPending pendingLabel="Sending" onClick={onClick}>
          Send
        </Button>
      </form>,
    );
    const button = screen.getByRole("button", { name: "Send" });
    await userEvent.click(button);
    expect(onClick).not.toHaveBeenCalled();
    expect(onSubmit).not.toHaveBeenCalled();
    expect(document.activeElement).toBe(button);
    expect(button.getAttribute("aria-disabled")).toBe("true");
    expect(screen.getByRole("status").textContent).toBe("Sending");
  });

  it("keeps blocked activations away from ancestors and capture handlers", async () => {
    const parent = vi.fn();
    const capture = vi.fn();
    const onClick = vi.fn();
    render(
      <div onClick={parent}>
        <Button isPending onClick={onClick} onClickCapture={capture}>
          Pending
        </Button>
        <Button aria-disabled onClick={onClick}>
          Unavailable
        </Button>
      </div>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Pending" }));
    await userEvent.click(screen.getByRole("button", { name: "Unavailable" }));
    expect(parent).not.toHaveBeenCalled();
    expect(capture).not.toHaveBeenCalled();
    expect(onClick).not.toHaveBeenCalled();
  });

  it("forwards its ref and has no axe violations", async () => {
    const ref = createRef<HTMLButtonElement>();
    const { container } = render(<Button ref={ref}>Send</Button>);
    expect(ref.current?.tagName).toBe("BUTTON");
    expect(await violations(container)).toEqual([]);
  });
});

describe("TextInput", () => {
  it("wires label, description and error to the input", async () => {
    const { container } = render(
      <TextInput
        label="رقم الهوية"
        description="عشرة أرقام"
        errorMessage="الرقم غير مكتمل"
        isInvalid
        isRequired
      />,
    );
    const input = screen.getByRole("textbox", { name: "رقم الهوية" });
    expect(input.getAttribute("aria-invalid")).toBe("true");
    const described = (input.getAttribute("aria-describedby") ?? "")
      .split(" ")
      .map((id) => document.getElementById(id)?.textContent);
    expect(described).toContain("عشرة أرقام");
    expect(described).toContain("الرقم غير مكتمل");
    expect(await violations(container)).toEqual([]);
  });

  it("works controlled and uncontrolled", async () => {
    function Controlled() {
      const [value, setValue] = useState("");
      return (
        <>
          <TextInput label="Controlled" value={value} onChange={setValue} />
          <output>{value}</output>
        </>
      );
    }
    render(
      <>
        <Controlled />
        <TextInput label="Uncontrolled" defaultValue="a" />
      </>,
    );
    await userEvent.type(screen.getByRole("textbox", { name: "Controlled" }), "abc");
    await userEvent.type(screen.getByRole("textbox", { name: "Uncontrolled" }), "b");
    expect(screen.getByRole("status").textContent).toBe("abc");
    expect(screen.getByRole("textbox", { name: "Uncontrolled" })).toHaveProperty("value", "ab");
  });

  it("supports left-to-right values and forwards the ref", () => {
    const ref = createRef<HTMLInputElement>();
    render(<TextInput ref={ref} label="الجوال" inputDirection="ltr" type="tel" />);
    expect(ref.current?.getAttribute("dir")).toBe("ltr");
  });
});

describe("Alert", () => {
  it("is not a live region unless asked", () => {
    render(<Alert title="Static" />);
    expect(screen.queryByRole("alert")).toBeNull();
    expect(screen.queryByRole("status")).toBeNull();
  });

  it("announces, dismisses and passes axe", async () => {
    const onDismiss = vi.fn();
    const { container } = render(
      <Alert
        tone="danger"
        toneLabel="خطأ"
        announce="assertive"
        title="تعذر الإرسال"
        onDismiss={onDismiss}
        dismissLabel="إغلاق"
      >
        حاول مرة أخرى.
      </Alert>,
    );
    expect(screen.getByRole("alert").textContent).toContain("تعذر الإرسال");
    await userEvent.click(screen.getByRole("button", { name: "إغلاق" }));
    expect(onDismiss).toHaveBeenCalledOnce();
    expect(await violations(container)).toEqual([]);
  });

  it("wraps a zero body and forwards its ref", () => {
    const ref = createRef<HTMLDivElement>();
    const { container } = render(
      <Alert ref={ref} title="Count">
        {0}
      </Alert>,
    );
    expect(container.querySelector(".msh-alert__body")?.textContent).toBe("0");
    expect(ref.current?.className).toBe("msh-alert");
  });

  it("renders user content as text, not markup", () => {
    const { container } = render(<Alert title={"<img src=x onerror=alert(1)>"} />);
    expect(container.querySelector("img")).toBeNull();
  });
});
