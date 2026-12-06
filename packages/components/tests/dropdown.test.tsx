import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axe from "axe-core";
import { createRef, type ComponentProps } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DropdownInput, DropdownItem } from "../src/index.js";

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

function City(props: Partial<ComponentProps<typeof DropdownInput>>) {
  return (
    <DropdownInput label="City" placeholder="Choose a city" name="city" {...props}>
      <DropdownItem id="ruh">Riyadh</DropdownItem>
      <DropdownItem id="jed" isDisabled>
        Jeddah
      </DropdownItem>
      <DropdownItem id="dmm">Dammam</DropdownItem>
    </DropdownInput>
  );
}

const trigger = () => screen.getByRole("button", { name: /City/ });

describe("DropdownInput", () => {
  it("names the trigger, shows the placeholder and wires messages", async () => {
    const ref = createRef<HTMLButtonElement>();
    const { container } = render(
      <City ref={ref} description="Where you live" errorMessage="Required" isInvalid isRequired />,
    );
    expect(ref.current).toBe(trigger());
    expect(trigger().textContent).toBe("Choose a city");
    expect(described(trigger())).toEqual(expect.arrayContaining(["Where you live", "Required"]));
    expect(container.querySelector(".msh-field")!.hasAttribute("data-invalid")).toBe(true);
    expect(await violations(container)).toEqual([]);
  });

  it("opens with the keyboard, skips disabled options, selects and returns focus", async () => {
    const onChange = vi.fn();
    const { container } = render(
      <form>
        <City onChange={onChange} />
      </form>,
    );
    await userEvent.tab();
    await userEvent.keyboard("{Enter}");
    expect(screen.getByRole("listbox", { name: "City" })).toBeTruthy();
    expect(await violations(document.body)).toEqual([]);
    await userEvent.keyboard("{ArrowDown}{Enter}");
    expect(onChange).toHaveBeenLastCalledWith("dmm");
    expect(screen.queryByRole("listbox")).toBeNull();
    // React Aria restores focus after the popover has gone.
    await waitFor(() => expect(document.activeElement).toBe(trigger()));
    expect(trigger().textContent).toBe("Dammam");
    expect(new FormData(container.querySelector("form")!).get("city")).toBe("dmm");
  });

  it("closes with Escape without changing the value", async () => {
    render(<City defaultValue="ruh" />);
    await userEvent.tab();
    await userEvent.keyboard("{Enter}{ArrowDown}{Escape}");
    expect(screen.queryByRole("listbox")).toBeNull();
    expect(trigger().textContent).toBe("Riyadh");
  });

  it("marks the selected option and does not open when disabled", async () => {
    const { rerender } = render(<City value="dmm" />);
    await userEvent.click(trigger());
    expect(screen.getByRole("option", { name: "Dammam" }).getAttribute("aria-selected")).toBe("true");
    expect(screen.getByRole("option", { name: "Jeddah" }).getAttribute("aria-disabled")).toBe("true");
    await userEvent.keyboard("{Escape}");
    rerender(<City isDisabled />);
    await userEvent.click(trigger());
    expect(screen.queryByRole("listbox")).toBeNull();
  });

  it("does not apply native validation unless asked", () => {
    const { container, unmount } = render(
      <form>
        <City isRequired />
      </form>,
    );
    expect(container.querySelector("form")!.checkValidity()).toBe(true);
    unmount();
    const native = render(
      <form>
        <City isRequired validationBehavior="native" />
      </form>,
    );
    expect(native.container.querySelector("form")!.checkValidity()).toBe(false);
  });
});
