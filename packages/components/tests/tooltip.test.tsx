import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axe from "axe-core";
import { afterEach, describe, expect, it } from "vitest";
import { Button, MashrabiyaProvider, Tooltip } from "../src/index.js";

afterEach(cleanup);

const tooltip = () => screen.getByRole("tooltip");

describe("Tooltip", () => {
  it("opens on keyboard focus, describes the trigger and closes on Escape", async () => {
    render(
      <Tooltip content="Saves a draft" title="Save" delay={0}>
        <Button>Save</Button>
      </Tooltip>,
    );
    const trigger = screen.getByRole("button", { name: "Save" });
    await userEvent.tab();
    expect(document.activeElement).toBe(trigger);
    expect(tooltip().textContent).toBe("SaveSaves a draft");
    expect(trigger.getAttribute("aria-describedby")).toBe(tooltip().id);
    expect(tooltip().classList.contains("msh-popover")).toBe(true);
    const result = await axe.run(document.body, {
      rules: { "color-contrast": { enabled: false }, region: { enabled: false } },
    });
    expect(result.violations.map((v) => v.id)).toEqual([]);
    await userEvent.keyboard("{Escape}");
    expect(screen.queryByRole("tooltip")).toBeNull();
    expect(document.activeElement).toBe(trigger);
  });

  it("does not open when disabled", async () => {
    render(
      <Tooltip content="Help" isDisabled>
        <Button>Help</Button>
      </Tooltip>,
    );
    await userEvent.tab();
    expect(screen.queryByRole("tooltip")).toBeNull();
  });

  it("marks the inverted style, hides the icon and can drop the arrow", () => {
    render(
      <Tooltip content="Help" inverted showArrow={false} icon={<svg data-testid="icon" />} defaultOpen>
        <Button>Help</Button>
      </Tooltip>,
    );
    expect(tooltip().hasAttribute("data-inverted")).toBe(true);
    expect(screen.getByTestId("icon").parentElement!.getAttribute("aria-hidden")).toBe("true");
    expect(tooltip().querySelector(".msh-tooltip__arrow")).toBeNull();
  });

  it("renders into the provider container", () => {
    render(
      <MashrabiyaProvider locale="ar-SA">
        <Tooltip content="مساعدة" defaultOpen>
          <Button>مساعدة</Button>
        </Tooltip>
      </MashrabiyaProvider>,
    );
    expect(tooltip().closest(".msh-overlay-root")!.getAttribute("dir")).toBe("rtl");
  });

  it("keeps the trigger's own handlers", () => {
    let pressed = 0;
    render(
      <Tooltip content="Help">
        <Button onClick={() => pressed++}>Help</Button>
      </Tooltip>,
    );
    act(() => fireEvent.click(screen.getByRole("button")));
    expect(pressed).toBe(1);
  });
});
