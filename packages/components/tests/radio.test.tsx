import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axe from "axe-core";
import { createRef } from "react";
import { I18nProvider } from "react-aria-components";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Radio, RadioGroup, type RadioGroupProps } from "../src/index.js";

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

const radio = (name: string) => screen.getByRole<HTMLInputElement>("radio", { name });

function Delivery(props: Partial<RadioGroupProps>) {
  return (
    <RadioGroup label="Delivery" name="delivery" {...props}>
      <Radio value="sms">SMS</Radio>
      <Radio value="email" description="Within a day">
        Email
      </Radio>
      <Radio value="post">Post</Radio>
    </RadioGroup>
  );
}

describe("RadioGroup", () => {
  it("names the group and each option, and wires descriptions", async () => {
    const { container } = render(<Delivery description="Pick one" />);
    expect(described(screen.getByRole("radiogroup", { name: "Delivery" }))).toContain("Pick one");
    expect(described(radio("Email"))).toContain("Within a day");
    expect(container.querySelector(".msh-radio")!.getAttribute("data-variant")).toBe("primary");
    expect(await violations(container)).toEqual([]);
  });

  it("is one tab stop and arrow keys move the selection", async () => {
    const onChange = vi.fn();
    render(
      <>
        <Delivery onChange={onChange} />
        <button>next</button>
      </>,
    );
    await userEvent.tab();
    expect(document.activeElement).toBe(radio("SMS"));
    await userEvent.keyboard("{ArrowDown}");
    expect(radio("Email").checked).toBe(true);
    expect(onChange).toHaveBeenLastCalledWith("email");
    await userEvent.tab();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "next" }));
  });

  it("reverses the horizontal arrow keys for a right-to-left locale", async () => {
    render(
      <I18nProvider locale="ar-SA">
        <Delivery orientation="horizontal" defaultValue="sms" />
      </I18nProvider>,
    );
    await userEvent.tab();
    await userEvent.keyboard("{ArrowLeft}");
    expect(radio("Email").checked).toBe(true);
  });

  it("submits its value, and shows and wires the group error", async () => {
    const { container } = render(
      <form>
        <Delivery defaultValue="post" isInvalid errorMessage="ERR" />
      </form>,
    );
    expect(new FormData(container.querySelector("form")!).get("delivery")).toBe("post");
    expect(screen.getByRole("radiogroup").getAttribute("aria-invalid")).toBe("true");
    expect(described(screen.getByRole("radiogroup"))).toContain("ERR");
    expect(await violations(container)).toEqual([]);
  });

  it("does not apply native validation by default, and does when asked", () => {
    const { container, unmount } = render(
      <form>
        <Delivery isRequired />
      </form>,
    );
    expect(radio("SMS").required).toBe(false);
    expect(container.querySelector("form")!.checkValidity()).toBe(true);
    unmount();
    render(<Delivery isRequired validationBehavior="native" />);
    expect(radio("SMS").required).toBe(true);
  });

  it("forwards refs and does not change when read-only or disabled", async () => {
    const group = createRef<HTMLDivElement>();
    const input = createRef<HTMLInputElement>();
    render(
      <>
        <RadioGroup ref={group} label="Locked" isReadOnly defaultValue="a">
          <Radio ref={input} value="a">
            A
          </Radio>
          <Radio value="b">B</Radio>
        </RadioGroup>
        <RadioGroup label="Off" isDisabled>
          <Radio value="c">C</Radio>
        </RadioGroup>
      </>,
    );
    await userEvent.click(radio("B"));
    await userEvent.click(radio("C"));
    expect(radio("A").checked).toBe(true);
    expect(radio("C").checked).toBe(false);
    expect(group.current?.className).toBe("msh-radio-group");
    expect(input.current).toBe(radio("A"));
  });
});

describe("RadioGroup tab stop", () => {
  // Regression: the stop used to be corrected in a timer after focus, so a Tab pressed straight away moved to
  // the next radio instead of leaving the group. It must be right in the same task as the focus.
  it("narrows the tab stop to the focused radio at once when nothing is checked", () => {
    render(<Delivery value="" />);
    const all = screen.getAllByRole<HTMLInputElement>("radio");
    expect(all.map((r) => r.tabIndex)).toEqual([0, 0, 0]);
    all[1]!.focus();
    // No waitFor, no fake timers: assert in the same synchronous turn as the focus.
    expect(all.map((r) => r.tabIndex)).toEqual([-1, 0, -1]);
  });

  const stops = () =>
    screen
      .getAllByRole<HTMLInputElement>("radio")
      .filter((r) => !r.disabled && r.tabIndex === 0)
      .map((r) => r.value)
      .join("");

  function Group({ value, disabled }: { value: string | null; disabled?: string }) {
    return (
      <RadioGroup label="L" value={value}>
        {["a", "b", "c"].map((v) => (
          <Radio key={v} value={v} isDisabled={v === disabled}>
            {v}
          </Radio>
        ))}
      </RadioGroup>
    );
  }

  // With nothing checked every radio stays tabbable so the group can be entered. Chromium then treats each
  // as its own stop, so focusing one narrows the stop to it (see the next test).
  it("follows every change of value and disabled state", async () => {
    const { rerender } = render(<Group value="" />);
    const steps: Array<[string | null, string | undefined, string]> = [
      ["", undefined, "abc"],
      [null, undefined, "abc"],
      ["c", undefined, "c"],
      [null, undefined, "abc"],
      ["zzz", undefined, "abc"],
      ["zzz", "a", "bc"],
      ["zzz", undefined, "abc"],
      ["b", "b", "a"],
      ["", "b", "ac"],
      ["b", undefined, "b"],
    ];
    for (const [value, disabled, expected] of steps) {
      rerender(<Group value={value} disabled={disabled} />);
      await waitFor(() => expect(stops(), `${value}/${disabled}`).toBe(expected));
    }
  });
});
