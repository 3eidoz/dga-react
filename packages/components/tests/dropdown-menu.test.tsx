import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axe from "axe-core";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  Button,
  DropdownMenu,
  DropdownMenuItem,
  DropdownMenuSection,
  MashrabiyaProvider,
} from "../src/index.js";

afterEach(cleanup);

function Actions(props: Partial<React.ComponentProps<typeof DropdownMenu>>) {
  return (
    <DropdownMenu trigger={<Button>Actions</Button>} {...props}>
      <DropdownMenuSection title="Request">
        <DropdownMenuItem id="edit" trail="E">
          Edit
        </DropdownMenuItem>
        <DropdownMenuItem id="copy" isDisabled>
          Duplicate
        </DropdownMenuItem>
      </DropdownMenuSection>
      <DropdownMenuSection title="Danger">
        <DropdownMenuItem id="delete" icon={<svg data-testid="icon" />}>
          Delete
        </DropdownMenuItem>
      </DropdownMenuSection>
    </DropdownMenu>
  );
}

const trigger = () => screen.getByRole("button", { name: "Actions" });

describe("DropdownMenu", () => {
  it("opens from the keyboard on the first item, names groups, and has no axe violations", async () => {
    render(<Actions />);
    const button = trigger();
    expect(button.getAttribute("aria-haspopup")).toBe("true");
    button.focus();
    await userEvent.keyboard("{Enter}");
    const menu = screen.getByRole("menu");
    expect(button.getAttribute("aria-expanded")).toBe("true");
    expect(menu.getAttribute("aria-labelledby")).toBe(button.id);
    expect(document.activeElement).toBe(screen.getByRole("menuitem", { name: /Edit/ }));
    expect(screen.getByRole("group", { name: "Request" })).toBeTruthy();
    expect(screen.getByTestId("icon").parentElement!.getAttribute("aria-hidden")).toBe("true");
    const result = await axe.run(document.body, {
      rules: { "color-contrast": { enabled: false }, region: { enabled: false } },
    });
    expect(result.violations.map((v) => v.id)).toEqual([]);
  });

  it("skips disabled items, runs onAction, closes and returns focus", async () => {
    const onAction = vi.fn();
    render(<Actions onAction={onAction} />);
    const button = trigger();
    button.focus();
    await userEvent.keyboard("{Enter}");
    await userEvent.keyboard("{ArrowDown}");
    expect(document.activeElement).toBe(screen.getByRole("menuitem", { name: "Delete" }));
    await userEvent.keyboard("{Enter}");
    expect(onAction.mock.calls[0]![0]).toBe("delete");
    expect(screen.queryByRole("menu")).toBeNull();
    await waitFor(() => expect(document.activeElement).toBe(button));
  });

  it("closes on Escape without an action", async () => {
    const onAction = vi.fn();
    render(<Actions onAction={onAction} />);
    await userEvent.click(trigger());
    await userEvent.keyboard("{Escape}");
    expect(screen.queryByRole("menu")).toBeNull();
    expect(onAction).not.toHaveBeenCalled();
  });

  it("supports single selection with menuitemradio", async () => {
    const onSelectionChange = vi.fn();
    render(
      <DropdownMenu
        trigger={<Button>Sort</Button>}
        selectionMode="single"
        defaultSelectedKeys={["new"]}
        onSelectionChange={onSelectionChange}
      >
        <DropdownMenuItem id="new">Newest</DropdownMenuItem>
        <DropdownMenuItem id="old">Oldest</DropdownMenuItem>
      </DropdownMenu>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Sort" }));
    const newest = screen.getByRole("menuitemradio", { name: "Newest" });
    expect(newest.getAttribute("aria-checked")).toBe("true");
    await userEvent.click(screen.getByRole("menuitemradio", { name: "Oldest" }));
    expect([...onSelectionChange.mock.calls[0]![0]]).toEqual(["old"]);
  });

  it("renders into the provider container", async () => {
    render(
      <MashrabiyaProvider locale="ar-SA">
        <Actions />
      </MashrabiyaProvider>,
    );
    await userEvent.click(trigger());
    expect(screen.getByRole("menu").closest(".msh-overlay-root")!.getAttribute("dir")).toBe("rtl");
  });
});
